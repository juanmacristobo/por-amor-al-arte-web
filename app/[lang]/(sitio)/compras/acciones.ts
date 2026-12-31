"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { compras, productos } from "@/db/esquema";
import { accesoA } from "@/lib/acceso";
import { usuarioActual } from "@/lib/admin";
import { leerAjustes } from "@/lib/ajustes";
import { claveNueva, compraPendiente, compraPorClave, leerClave, topeSinCuenta, urlCompraSinCuenta, urlProducto } from "@/lib/compras";
import { getDB } from "@/lib/db";
import { emailValido } from "@/lib/formato";
import { esIdioma, IDIOMA_BASE } from "@/lib/idiomas";
import { VERSION_TERMINOS } from "@/lib/legales/tipos";

// Todo se decide en el servidor: el monto sale de la base, nunca del formulario.

export async function iniciarCompra(datos: FormData) {
  const pedido = String(datos.get("idioma") ?? "");
  const idioma = esIdioma(pedido) ? pedido : IDIOMA_BASE;
  const slug = String(datos.get("slug") ?? "");
  const elegido = datos.get("metodo");
  const metodo = elegido === "efectivo" || elegido === "paypal" ? elegido : "transferencia";

  const urlComprar = `/${idioma}/comprar/${encodeURIComponent(slug)}`;

  const usuario = await usuarioActual();
  // Sin aceptar los términos no hay compra (la casilla es obligatoria también en el formulario).
  // "sitio_web" es la trampa para robots: las personas no ven ese campo.
  if (datos.get("acepto") !== "si" || datos.get("sitio_web")) redirect(urlComprar);

  const db = await getDB();
  const [producto] = await db
    .select()
    .from(productos)
    .where(and(eq(productos.slug, slug), eq(productos.estado, "publicado")));
  // La página de compra explica que ya no está a la venta.
  if (!producto || producto.gratis || producto.precioArsCentavos === null) redirect(urlComprar);

  // Con la clave de una compra sin cuenta, se le cambia el email o la forma de pago a esa.
  const cambia = await compraPorClave(leerClave(datos.get("clave")), idioma);
  if (cambia && (cambia.productoId !== producto.id || cambia.estado !== "pendiente")) redirect(urlCompraSinCuenta(cambia.clave!, idioma));

  // Sin cuenta se compran solo los patrones: a un curso se vuelve muchas veces.
  const sinCuenta = !usuario || cambia !== null;
  if (sinCuenta && producto.tipo !== "patron") redirect(urlComprar);
  const email = sinCuenta
    ? String(datos.get("email") ?? "").trim().toLowerCase()
    : (usuario.primaryEmailAddress?.emailAddress ?? "");
  if (sinCuenta && !emailValido(email)) redirect(`${urlComprar}?error=email${cambia ? `&cambiar=1&clave=${cambia.clave}` : ""}`);

  // Si ya lo tiene (o es la admin), no hay nada que comprar.
  const acceso = await accesoA(producto);
  if (acceso.puede) redirect(urlProducto(producto.tipo, producto.slug, idioma));

  // PayPal es en dólares; transferencia y efectivo, en pesos.
  const paypal = metodo === "paypal";
  const moneda = paypal ? "USD" : "ARS";
  const precio = paypal ? producto.precioUsdCentavos : producto.precioArsCentavos;
  if (!precio || (paypal && !(await leerAjustes()).paypal)) redirect(urlComprar);

  // Si ya tenía una compra esperando el pago, se reusa en vez de crear otra. Sin cuenta, solo con su
  // clave: buscarla por email le daría el link a cualquiera que escriba el email de otra persona.
  const pendiente = sinCuenta ? cambia : await compraPendiente(usuario.id, producto.id);
  let destino: string;
  if (pendiente) {
    destino = pendiente.clave ? urlCompraSinCuenta(pendiente.clave, idioma) : `/${idioma}/compras/${pendiente.id}`;
    // Si ya avisó que pagó, no se cambia nada hasta que la admin lo resuelva.
    await db
      .update(compras)
      .set({
        email,
        metodo,
        idioma,
        moneda,
        terminosVersion: VERSION_TERMINOS,
        // Si no cambia de moneda, se respeta el precio que ya vio.
        montoCentavos: pendiente.moneda === moneda ? pendiente.montoCentavos : precio,
      })
      .where(and(eq(compras.id, pendiente.id), eq(compras.estado, "pendiente"), isNull(compras.avisoPagoEn)));
  } else {
    if (sinCuenta && (await topeSinCuenta())) redirect(`${urlComprar}?error=tope`);
    const clave = sinCuenta ? claveNueva() : null;
    const [nueva] = await db
      .insert(compras)
      .values({
        usuarioId: sinCuenta ? "" : usuario.id,
        clave,
        email,
        productoId: producto.id,
        metodo,
        estado: "pendiente",
        montoCentavos: precio,
        moneda,
        idioma,
        terminosVersion: VERSION_TERMINOS,
      })
      .returning({ id: compras.id });
    destino = clave ? urlCompraSinCuenta(clave, idioma) : `/${idioma}/compras/${nueva.id}`;
  }

  revalidatePath("/", "layout");
  redirect(destino);
}

export async function avisarPago(datos: FormData) {
  const id = Number(datos.get("id"));
  const nota = String(datos.get("nota") ?? "").trim().slice(0, 300);
  const clave = leerClave(datos.get("clave"));
  const usuario = clave ? null : await usuarioActual();
  if ((!clave && !usuario) || !Number.isInteger(id)) return;

  const db = await getDB();
  // Solo la dueña de la compra (la de la cuenta, o quien tiene la clave si compró sin cuenta), y solo mientras está pendiente.
  await db
    .update(compras)
    .set({ notaClienta: nota || null, avisoPagoEn: new Date().toISOString() })
    .where(and(eq(compras.id, id), clave ? eq(compras.clave, clave) : eq(compras.usuarioId, usuario!.id), eq(compras.estado, "pendiente")));
  revalidatePath("/", "layout");
}

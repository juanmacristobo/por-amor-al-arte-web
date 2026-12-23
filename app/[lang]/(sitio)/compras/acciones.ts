"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { compras, productos } from "@/db/esquema";
import { accesoA } from "@/lib/acceso";
import { usuarioActual } from "@/lib/admin";
import { leerAjustes } from "@/lib/ajustes";
import { compraPendiente, urlProducto } from "@/lib/compras";
import { getDB } from "@/lib/db";
import { esIdioma, IDIOMA_BASE } from "@/lib/idiomas";
import { VERSION_TERMINOS } from "@/lib/legales/tipos";

// Todo se decide en el servidor: el monto sale de la base, nunca del formulario.

export async function iniciarCompra(datos: FormData) {
  const pedido = String(datos.get("idioma") ?? "");
  const idioma = esIdioma(pedido) ? pedido : IDIOMA_BASE;
  const slug = String(datos.get("slug") ?? "");
  const elegido = datos.get("metodo");
  const metodo = elegido === "efectivo" || elegido === "paypal" ? elegido : "transferencia";

  const usuario = await usuarioActual();
  // Sin aceptar los términos no hay compra (la casilla es obligatoria también en el formulario).
  if (!usuario || datos.get("acepto") !== "si") redirect(`/${idioma}/comprar/${encodeURIComponent(slug)}`);

  const db = await getDB();
  const [producto] = await db
    .select()
    .from(productos)
    .where(and(eq(productos.slug, slug), eq(productos.estado, "publicado")));
  // La página de compra explica que ya no está a la venta.
  if (!producto || producto.gratis || producto.precioArsCentavos === null) redirect(`/${idioma}/comprar/${encodeURIComponent(slug)}`);

  // Si ya lo tiene (o es la admin), no hay nada que comprar.
  const acceso = await accesoA(producto);
  if (acceso.puede) redirect(urlProducto(producto.tipo, producto.slug, idioma));

  // PayPal es en dólares; transferencia y efectivo, en pesos.
  const paypal = metodo === "paypal";
  const moneda = paypal ? "USD" : "ARS";
  const precio = paypal ? producto.precioUsdCentavos : producto.precioArsCentavos;
  if (!precio || (paypal && !(await leerAjustes()).paypal)) redirect(`/${idioma}/comprar/${slug}`);

  // Si ya tenía una compra esperando el pago, se reusa en vez de crear otra.
  const pendiente = await compraPendiente(usuario.id, producto.id);
  let id: number;
  if (pendiente) {
    id = pendiente.id;
    // Si ya avisó que pagó, no se cambia nada hasta que la admin lo resuelva.
    await db
      .update(compras)
      .set({
        metodo,
        idioma,
        moneda,
        terminosVersion: VERSION_TERMINOS,
        // Si no cambia de moneda, se respeta el precio que ya vio.
        montoCentavos: pendiente.moneda === moneda ? pendiente.montoCentavos : precio,
      })
      .where(and(eq(compras.id, id), eq(compras.estado, "pendiente"), isNull(compras.avisoPagoEn)));
  } else {
    const [nueva] = await db
      .insert(compras)
      .values({
        usuarioId: usuario.id,
        email: usuario.primaryEmailAddress?.emailAddress ?? "",
        productoId: producto.id,
        metodo,
        estado: "pendiente",
        montoCentavos: precio,
        moneda,
        idioma,
        terminosVersion: VERSION_TERMINOS,
      })
      .returning({ id: compras.id });
    id = nueva.id;
  }

  revalidatePath("/", "layout");
  redirect(`/${idioma}/compras/${id}`);
}

export async function avisarPago(datos: FormData) {
  const id = Number(datos.get("id"));
  const nota = String(datos.get("nota") ?? "").trim().slice(0, 300);
  const usuario = await usuarioActual();
  if (!usuario || !Number.isInteger(id)) return;

  const db = await getDB();
  // Solo la dueña de la compra, y solo mientras está pendiente.
  await db
    .update(compras)
    .set({ notaClienta: nota || null, avisoPagoEn: new Date().toISOString() })
    .where(and(eq(compras.id, id), eq(compras.usuarioId, usuario.id), eq(compras.estado, "pendiente")));
  revalidatePath("/", "layout");
}

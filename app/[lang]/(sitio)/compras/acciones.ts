"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull, ne } from "drizzle-orm";
import { compras, productos } from "@/db/esquema";
import { accesoA } from "@/lib/acceso";
import { usuarioActual } from "@/lib/admin";
import { compraPendiente, leerCompra, urlProducto } from "@/lib/compras";
import { getDB } from "@/lib/db";
import { esIdioma, IDIOMA_BASE } from "@/lib/idiomas";
import { crearOrden, ofrecePaypal, sincronizarOrden } from "@/lib/paypal";

// Todo se decide en el servidor: el monto sale de la base, nunca del formulario.

export async function iniciarCompra(datos: FormData) {
  const pedido = String(datos.get("idioma") ?? "");
  const idioma = esIdioma(pedido) ? pedido : IDIOMA_BASE;
  const slug = String(datos.get("slug") ?? "");
  const elegido = datos.get("metodo");
  const metodo = elegido === "efectivo" || elegido === "paypal" ? elegido : "transferencia";

  const usuario = await usuarioActual();
  if (!usuario) redirect(`/${idioma}/comprar/${slug}`);

  const db = await getDB();
  const [producto] = await db
    .select()
    .from(productos)
    .where(and(eq(productos.slug, slug), eq(productos.estado, "publicado")));
  if (!producto || producto.gratis || producto.precioArsCentavos === null) redirect(`/${idioma}`);

  // Si ya lo tiene (o es la admin), no hay nada que comprar.
  const acceso = await accesoA(producto);
  if (acceso.puede) redirect(urlProducto(producto.tipo, producto.slug, idioma));

  const paypal = metodo === "paypal";
  if (paypal && (!producto.precioUsdCentavos || !ofrecePaypal(usuario))) redirect(`/${idioma}/comprar/${slug}`);

  // Si ya tenía una compra esperando el pago, se reusa en vez de crear otra.
  const pendiente = await compraPendiente(usuario.id, producto.id);
  let id: number;
  if (pendiente) {
    id = pendiente.id;
    const pagina = `/${idioma}/compras/${id}`;
    // Ya avisó que pagó (o PayPal ya cobró): no se cambia nada hasta que se resuelva.
    if (pendiente.avisoPagoEn) redirect(pagina);
    // Por si pagó en PayPal y cerró la pestaña antes de volver: primero se averigua eso.
    if (pendiente.idExterno) {
      const { resultado } = await sincronizarOrden(pendiente.idExterno);
      revalidatePath("/", "layout");
      if (resultado === "error") redirect(`${pagina}?paypal=error`);
      if (resultado !== "sin-pagar") redirect(pagina);
    }
    if (!paypal) {
      await db
        .update(compras)
        .set({
          metodo,
          idioma,
          moneda: "ARS",
          // Si venía de PayPal estaba en dólares. Si ya era en pesos, se respeta el precio que vio.
          montoCentavos: pendiente.moneda === "ARS" ? pendiente.montoCentavos : producto.precioArsCentavos,
        })
        .where(and(eq(compras.id, id), eq(compras.estado, "pendiente"), isNull(compras.avisoPagoEn)));
    }
  } else {
    const [nueva] = await db
      .insert(compras)
      .values({
        usuarioId: usuario.id,
        email: usuario.primaryEmailAddress?.emailAddress ?? "",
        productoId: producto.id,
        metodo,
        estado: "pendiente",
        montoCentavos: paypal ? producto.precioUsdCentavos! : producto.precioArsCentavos,
        moneda: paypal ? "USD" : "ARS",
        idioma,
      })
      .returning({ id: compras.id });
    id = nueva.id;
  }

  let destino = `/${idioma}/compras/${id}`;
  if (paypal) {
    const compra = await leerCompra(id, idioma);
    destino = (await crearOrden(id, producto.precioUsdCentavos!, compra?.titulo ?? "", idioma)) ?? `${destino}?paypal=error`;
  }
  revalidatePath("/", "layout");
  redirect(destino);
}

export async function avisarPago(datos: FormData) {
  const id = Number(datos.get("id"));
  const nota = String(datos.get("nota") ?? "").trim().slice(0, 300);
  const usuario = await usuarioActual();
  if (!usuario || !Number.isInteger(id)) return;

  const db = await getDB();
  // Solo la dueña de la compra, y solo mientras está pendiente. En PayPal avisa PayPal.
  await db
    .update(compras)
    .set({ notaClienta: nota || null, avisoPagoEn: new Date().toISOString() })
    .where(and(eq(compras.id, id), eq(compras.usuarioId, usuario.id), eq(compras.estado, "pendiente"), ne(compras.metodo, "paypal")));
  revalidatePath("/", "layout");
}

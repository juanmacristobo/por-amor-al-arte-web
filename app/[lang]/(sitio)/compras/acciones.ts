"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { compras, productos } from "@/db/esquema";
import { accesoA } from "@/lib/acceso";
import { usuarioActual } from "@/lib/admin";
import { compraPendiente, urlProducto } from "@/lib/compras";
import { getDB } from "@/lib/db";
import { esIdioma, IDIOMA_BASE } from "@/lib/idiomas";

// Todo se decide en el servidor: el monto sale de la base, nunca del formulario.

export async function iniciarCompra(datos: FormData) {
  const pedido = String(datos.get("idioma") ?? "");
  const idioma = esIdioma(pedido) ? pedido : IDIOMA_BASE;
  const slug = String(datos.get("slug") ?? "");
  const metodo = datos.get("metodo") === "efectivo" ? "efectivo" : "transferencia";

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

  // Si ya tenía una compra esperando el pago, se reusa en vez de crear otra.
  const pendiente = await compraPendiente(usuario.id, producto.id);
  let id: number;
  if (pendiente) {
    await db.update(compras).set({ metodo, idioma }).where(eq(compras.id, pendiente.id));
    id = pendiente.id;
  } else {
    const [nueva] = await db
      .insert(compras)
      .values({
        usuarioId: usuario.id,
        email: usuario.primaryEmailAddress?.emailAddress ?? "",
        productoId: producto.id,
        metodo,
        estado: "pendiente",
        montoCentavos: producto.precioArsCentavos,
        moneda: "ARS",
        idioma,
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

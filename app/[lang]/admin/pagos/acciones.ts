"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { arrepentimientos, compras } from "@/db/esquema";
import { exigirAdmin } from "@/lib/admin";
import { getDB } from "@/lib/db";
import { avisarCompraAprobada } from "@/lib/emails";

// El acceso al contenido depende solo del estado de la compra (ver lib/acceso.ts):
// con "aprobada" entra, con cualquier otro no.

type Estado = (typeof compras.$inferSelect)["estado"];

/** Cambia el estado solo si la compra está en uno de los estados esperados. Devuelve la compra si cambió. */
async function cambiarEstado(datos: FormData, desde: Estado[], cambios: Partial<typeof compras.$inferInsert>) {
  const id = Number(datos.get("id"));
  if (!Number.isInteger(id)) return null;
  const db = await getDB();
  const [compra] = await db
    .update(compras)
    .set(cambios)
    .where(and(eq(compras.id, id), inArray(compras.estado, desde)))
    .returning({ id: compras.id, idioma: compras.idioma });
  return compra ?? null;
}

/** Llegó la plata: habilita el contenido. También corrige un rechazo por error. */
export async function confirmarPago(datos: FormData) {
  const admin = await exigirAdmin();
  const compra = await cambiarEstado(datos, ["pendiente", "rechazada"], {
    estado: "aprobada",
    aprobadaPor: admin.email,
    aprobadaEn: new Date().toISOString(),
  });
  // Solo si esta vez cambió de estado: tocar dos veces el botón no manda dos emails.
  if (compra) await avisarCompraAprobada(compra.id, compra.idioma);
  revalidatePath("/", "layout");
}

export async function rechazarPago(datos: FormData) {
  await exigirAdmin();
  await cambiarEstado(datos, ["pendiente"], { estado: "rechazada" });
  revalidatePath("/", "layout");
}

/** La admin devolvió la plata por su cuenta: quita el acceso. No mueve dinero. */
export async function marcarReembolsada(datos: FormData) {
  await exigirAdmin();
  await cambiarEstado(datos, ["aprobada"], { estado: "reembolsada" });
  revalidatePath("/", "layout");
}

/** Para deshacer un reembolso marcado por error. No manda otro email. */
export async function devolverAcceso(datos: FormData) {
  await exigirAdmin();
  await cambiarEstado(datos, ["reembolsada"], { estado: "aprobada" });
  revalidatePath("/", "layout");
}

/** Saca de la lista un pedido de arrepentimiento ya respondido. No cambia ninguna compra. */
export async function resolverArrepentimiento(datos: FormData) {
  const admin = await exigirAdmin();
  const id = Number(datos.get("id"));
  if (!Number.isInteger(id)) return;
  const db = await getDB();
  await db
    .update(arrepentimientos)
    .set({ resueltoPor: admin.email, resueltoEn: new Date().toISOString() })
    .where(and(eq(arrepentimientos.id, id), isNull(arrepentimientos.resueltoEn)));
  revalidatePath("/", "layout");
}

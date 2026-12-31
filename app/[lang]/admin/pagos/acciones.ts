"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { arrepentimientos, compras } from "@/db/esquema";
import { exigirAdmin } from "@/lib/admin";
import { getDB } from "@/lib/db";
import { avisarCompraAprobada } from "@/lib/emails";
import { esIdioma, IDIOMA_BASE } from "@/lib/idiomas";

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
    .returning({ id: compras.id, idioma: compras.idioma, clave: compras.clave, enviadoEn: compras.enviadoEn });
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
  const avisada = compra ? await avisarCompraAprobada(compra.id, compra.idioma) : false;
  if (compra?.clave && avisada) await anotarEnvio(compra.id);
  revalidatePath("/", "layout");
  // Compró sin cuenta y no salió un email automático: la lleva a mandárselo.
  if (compra?.clave && !avisada && !compra.enviadoEn) {
    const idioma = String(datos.get("idioma") ?? "");
    redirect(`/${esIdioma(idioma) ? idioma : IDIOMA_BASE}/admin/pagos#mandar`);
  }
}

async function anotarEnvio(id: number) {
  const db = await getDB();
  await db
    .update(compras)
    .set({ enviadoEn: new Date().toISOString() })
    .where(and(eq(compras.id, id), eq(compras.estado, "aprobada"), isNotNull(compras.clave), isNull(compras.enviadoEn)));
}

/** La admin ya le mandó el link por email a quien compró sin cuenta. */
export async function marcarEnviada(datos: FormData) {
  await exigirAdmin();
  const id = Number(datos.get("id"));
  if (!Number.isInteger(id)) return;
  await anotarEnvio(id);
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

"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray, isNotNull, ne, or } from "drizzle-orm";
import { compras } from "@/db/esquema";
import { exigirAdmin } from "@/lib/admin";
import { getDB } from "@/lib/db";
import { avisarCompraAprobada } from "@/lib/emails";

// Confirmar un pago habilita el contenido: desde ese momento accesoA() la deja ver el PDF.
// También sirve para corregir un rechazo por error. Las de PayPal solo se pueden
// confirmar si PayPal ya cobró.
export async function confirmarPago(datos: FormData) {
  const admin = await exigirAdmin();
  const id = Number(datos.get("id"));
  if (!Number.isInteger(id)) return;
  const db = await getDB();
  const [aprobada] = await db
    .update(compras)
    .set({ estado: "aprobada", aprobadaPor: admin.email, aprobadaEn: new Date().toISOString() })
    .where(and(eq(compras.id, id), inArray(compras.estado, ["pendiente", "rechazada"]), or(ne(compras.metodo, "paypal"), isNotNull(compras.cobradoEn))))
    .returning({ id: compras.id, idioma: compras.idioma });
  // Solo si esta vez cambió de estado: tocar dos veces el botón no manda dos emails.
  if (aprobada) await avisarCompraAprobada(aprobada.id, aprobada.idioma);
  revalidatePath("/", "layout");
}

// Solo pagos manuales. Uno de PayPal ya está cobrado: se devuelve desde PayPal y la compra se marca sola.
export async function rechazarPago(datos: FormData) {
  await exigirAdmin();
  const id = Number(datos.get("id"));
  if (!Number.isInteger(id)) return;
  const db = await getDB();
  await db
    .update(compras)
    .set({ estado: "rechazada" })
    .where(and(eq(compras.id, id), eq(compras.estado, "pendiente"), ne(compras.metodo, "paypal")));
  revalidatePath("/", "layout");
}

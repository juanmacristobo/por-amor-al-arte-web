"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";
import { compras } from "@/db/esquema";
import { exigirAdmin } from "@/lib/admin";
import { getDB } from "@/lib/db";

// Confirmar un pago habilita el contenido: desde ese momento accesoA() la deja ver el PDF.
// También sirve para corregir un rechazo por error.
export async function confirmarPago(datos: FormData) {
  const admin = await exigirAdmin();
  const id = Number(datos.get("id"));
  if (!Number.isInteger(id)) return;
  const db = await getDB();
  await db
    .update(compras)
    .set({ estado: "aprobada", aprobadaPor: admin.email, aprobadaEn: new Date().toISOString() })
    .where(and(eq(compras.id, id), inArray(compras.estado, ["pendiente", "rechazada"])));
  revalidatePath("/", "layout");
}

export async function rechazarPago(datos: FormData) {
  await exigirAdmin();
  const id = Number(datos.get("id"));
  if (!Number.isInteger(id)) return;
  const db = await getDB();
  await db
    .update(compras)
    .set({ estado: "rechazada" })
    .where(and(eq(compras.id, id), eq(compras.estado, "pendiente")));
  revalidatePath("/", "layout");
}

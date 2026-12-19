"use server";

import { refresh } from "next/cache";
import { getDB } from "@/lib/db";

// Etapa 0: agrega una fila a la tabla de prueba para comprobar que se puede escribir en D1.
export async function agregarRegistroPrueba() {
  const db = await getDB();
  await db.prepare("INSERT INTO prueba_humo DEFAULT VALUES").run();
  refresh();
}

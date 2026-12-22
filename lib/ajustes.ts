import "server-only";
import { cache } from "react";
import { inArray, sql } from "drizzle-orm";
import { ajustes } from "@/db/esquema";
import { WHATSAPP_NUMERO } from "./config";
import { getDB } from "./db";

// Ajustes que la administradora edita desde el panel. Si nunca se guardaron,
// se usa el valor por defecto.
export const AJUSTES_POR_DEFECTO = {
  whatsapp: WHATSAPP_NUMERO,
  // Datos que ve la clienta para pagar por transferencia. Vacíos hasta que la admin los cargue.
  alias: "",
  titular: "",
  cbu: "",
  // Link paypal.me para cobrar en dólares. Vacío = no se ofrece PayPal.
  paypal: "",
  // Quién vende, para los términos y la privacidad. Lo que esté vacío no se muestra
  // (el domicilio, si está vacío, muestra solo la ciudad: nunca la dirección de la casa).
  legalNombre: "",
  legalCuit: "",
  legalDomicilio: "",
  legalEmail: "",
  legalHorario: "",
} as const;

export type ClaveAjuste = keyof typeof AJUSTES_POR_DEFECTO;
export type Ajustes = Record<ClaveAjuste, string>;

export const leerAjustes = cache(async (): Promise<Ajustes> => {
  const db = await getDB();
  const claves = Object.keys(AJUSTES_POR_DEFECTO) as ClaveAjuste[];
  const filas = await db.select().from(ajustes).where(inArray(ajustes.clave, claves));
  const resultado: Ajustes = { ...AJUSTES_POR_DEFECTO };
  for (const fila of filas) resultado[fila.clave as ClaveAjuste] = fila.valor;
  return resultado;
});

export async function guardarAjustes(valores: Partial<Ajustes>): Promise<void> {
  const db = await getDB();
  const filas = Object.entries(valores).map(([clave, valor]) => ({ clave, valor: valor ?? "" }));
  if (filas.length === 0) return;
  await db
    .insert(ajustes)
    .values(filas)
    .onConflictDoUpdate({
      target: ajustes.clave,
      set: { valor: sql`excluded.valor`, actualizadoEn: sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))` },
    });
}

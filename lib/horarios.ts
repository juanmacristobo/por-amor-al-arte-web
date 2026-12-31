import "server-only";
import { asc, eq } from "drizzle-orm";
import { horarios } from "@/db/esquema";
import { getDB } from "./db";

export const DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado"] as const;
export const LUGARES = ["oveja_reina", "zona_terrada"] as const;
export type Dia = (typeof DIAS)[number];
export type Lugar = (typeof LUGARES)[number];
export type Horario = typeof horarios.$inferSelect;

export function minutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + (m || 0);
}

// Ordena de lunes a sábado y, dentro del día, por hora ("9:30" antes que "14:00").
function ordenar(lista: Horario[]): Horario[] {
  return [...lista].sort((a, b) => DIAS.indexOf(a.dia) - DIAS.indexOf(b.dia) || minutos(a.hora) - minutos(b.hora));
}

/** Los que ve el público: solo los activos. */
export async function leerHorariosPublicos(): Promise<Horario[]> {
  const db = await getDB();
  return ordenar(await db.select().from(horarios).where(eq(horarios.activo, true)));
}

/** Todos, para el panel (también los ocultos). */
export async function leerTodosLosHorarios(): Promise<Horario[]> {
  const db = await getDB();
  return ordenar(await db.select().from(horarios).orderBy(asc(horarios.id)));
}

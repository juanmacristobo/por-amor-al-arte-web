"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, not } from "drizzle-orm";
import { horarios } from "@/db/esquema";
import { exigirAdmin, SinPermiso } from "@/lib/admin";
import { getDB } from "@/lib/db";
import { DIAS, LUGARES, minutos, type Dia, type Lugar } from "@/lib/horarios";
import { esIdioma } from "@/lib/idiomas";

export type EstadoHorario = { ok: boolean; mensaje: string } | null;

type DatosHorario = { dia: Dia; hora: string; horaFin: string; lugar: Lugar; hayCupo: boolean; nota: string | null };

// "09:30" -> "9:30". Devuelve null si no es una hora.
function leerHora(valor: FormDataEntryValue | null): string | null {
  const coincide = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(valor ?? "").trim());
  return coincide && `${Number(coincide[1])}:${coincide[2]}`;
}

// Revisa lo que llega del formulario. Nunca confiar en el navegador:
// los valores se validan acá, en el servidor.
function leerFormulario(datos: FormData): DatosHorario | string {
  const dia = String(datos.get("dia") ?? "");
  const lugar = String(datos.get("lugar") ?? "");
  const hora = leerHora(datos.get("hora"));
  const horaFin = leerHora(datos.get("horaFin"));
  const nota = String(datos.get("nota") ?? "").trim().slice(0, 300);

  if (!DIAS.includes(dia as Dia)) return "Elegí el día.";
  if (!LUGARES.includes(lugar as Lugar)) return "Elegí el lugar.";
  if (!hora) return "Escribí a qué hora empieza, por ejemplo 14:00.";
  if (!horaFin) return "Escribí a qué hora termina, por ejemplo 18:00.";
  if (minutos(horaFin) <= minutos(hora)) return "La hora en que termina tiene que ser después de la hora en que empieza.";

  return {
    dia: dia as Dia,
    lugar: lugar as Lugar,
    hora,
    horaFin,
    hayCupo: datos.get("hayCupo") === "on",
    nota: nota || null,
  };
}

function refrescar() {
  revalidatePath("/", "layout");
}

async function verificar(): Promise<EstadoHorario> {
  try {
    await exigirAdmin();
    return null;
  } catch (e) {
    if (e instanceof SinPermiso) return { ok: false, mensaje: e.message };
    throw e;
  }
}

export async function crearHorario(_previo: EstadoHorario, datos: FormData): Promise<EstadoHorario> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const valores = leerFormulario(datos);
  if (typeof valores === "string") return { ok: false, mensaje: valores };

  const db = await getDB();
  await db.insert(horarios).values(valores);
  refrescar();
  return { ok: true, mensaje: "Horario agregado." };
}

export async function editarHorario(_previo: EstadoHorario, datos: FormData): Promise<EstadoHorario> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const id = Number(datos.get("id"));
  if (!Number.isInteger(id)) return { ok: false, mensaje: "No encontré ese horario." };
  const valores = leerFormulario(datos);
  if (typeof valores === "string") return { ok: false, mensaje: valores };

  const db = await getDB();
  await db.update(horarios).set(valores).where(eq(horarios.id, id));
  refrescar();
  const idioma = String(datos.get("idioma") ?? "");
  redirect(`/${esIdioma(idioma) ? idioma : "es"}/admin/horarios`);
}

// Las acciones rápidas de la lista reciben el id en un campo oculto.
function idDe(datos: FormData): number | null {
  const id = Number(datos.get("id"));
  return Number.isInteger(id) ? id : null;
}

export async function alternarCupo(datos: FormData): Promise<void> {
  await exigirAdmin();
  const id = idDe(datos);
  if (id === null) return;
  const db = await getDB();
  await db.update(horarios).set({ hayCupo: not(horarios.hayCupo) }).where(eq(horarios.id, id));
  refrescar();
}

export async function alternarActivo(datos: FormData): Promise<void> {
  await exigirAdmin();
  const id = idDe(datos);
  if (id === null) return;
  const db = await getDB();
  await db.update(horarios).set({ activo: not(horarios.activo) }).where(eq(horarios.id, id));
  refrescar();
}

export async function borrarHorario(datos: FormData): Promise<void> {
  await exigirAdmin();
  const id = idDe(datos);
  if (id === null) return;
  const db = await getDB();
  await db.delete(horarios).where(eq(horarios.id, id));
  refrescar();
}

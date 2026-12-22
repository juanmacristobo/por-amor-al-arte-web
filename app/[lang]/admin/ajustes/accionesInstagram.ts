"use server";

import { revalidatePath } from "next/cache";
import { getArchivos } from "@/lib/archivos";
import { getDB } from "@/lib/db";
import { actualizarInstagram, conectar, guardarEmailAvisos } from "@/lib/instagram";
import { texto, verificar, type Estado } from "@/lib/panel";

const recursos = async () => ({ db: await getDB(), archivos: await getArchivos() });

export async function conectarInstagram(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const token = texto(datos, "token", 4000).replace(/\s/g, "");
  if (!/^[\w.|-]{30,}$/.test(token)) return { ok: false, mensaje: "Eso no parece un token. Copialo entero desde la página de Meta." };

  const r = await recursos();
  const conexion = await conectar(r, token);
  if (!conexion.ok) return conexion;
  const error = await actualizarInstagram(r);
  revalidatePath("/", "layout");
  return error
    ? { ok: false, mensaje: `Se conectó @${conexion.usuario}, pero no se pudieron traer los posteos. ${error}` }
    : { ok: true, mensaje: `Listo, @${conexion.usuario} quedó conectada.` };
}

export async function actualizarAhora(): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const error = await actualizarInstagram(await recursos());
  revalidatePath("/", "layout");
  return error ? { ok: false, mensaje: error } : { ok: true, mensaje: "Posteos actualizados." };
}

export async function guardarAvisos(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const email = texto(datos, "email", 254).toLowerCase();
  if (email && !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email)) return { ok: false, mensaje: "Revisá el email, parece que le falta algo." };
  await guardarEmailAvisos(await getDB(), email);
  revalidatePath("/", "layout");
  return { ok: true, mensaje: email ? "Email guardado." : "Listo, no se mandan avisos." };
}

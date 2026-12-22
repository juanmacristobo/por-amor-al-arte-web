"use server";

import { redirect } from "next/navigation";
import { esIdioma, IDIOMA_BASE } from "@/lib/idiomas";
import { confirmarAlta, pedirAlta, type ResultadoAlta } from "@/lib/novedades";

export type EstadoAlta = { resultado: ResultadoAlta; email: string } | null;

const idiomaDe = (datos: FormData) => {
  const pedido = String(datos.get("idioma") ?? "");
  return esIdioma(pedido) ? pedido : IDIOMA_BASE;
};

// No hace falta tener cuenta para suscribirse. La respuesta es la misma si el email
// ya estaba en la lista, para no revelar quién está suscripto.
export async function suscribirse(_previo: EstadoAlta, datos: FormData): Promise<EstadoAlta> {
  const email = String(datos.get("email") ?? "").trim().toLowerCase();
  if (datos.get("sitio_web")) return { resultado: "ok", email: "" };
  if (email.length > 254 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(email)) return { resultado: "email", email };
  return { resultado: await pedirAlta(email, idiomaDe(datos)), email };
}

export async function confirmar(datos: FormData) {
  const token = String(datos.get("token") ?? "");
  const ok = await confirmarAlta(token);
  redirect(`/${idiomaDe(datos)}/novedades/${encodeURIComponent(token)}${ok ? "" : "?error=1"}`);
}

"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin";
import { enviarNovedad, enviarPrueba, type Contenido, type Novedad } from "@/lib/novedades";
import { texto, verificar, type Estado } from "@/lib/panel";
import { emailsActivos } from "@/lib/resend";

export type EstadoNovedad = (NonNullable<Estado> & { enviada?: boolean }) | null;

const NOMBRES = { es: "español", en: "inglés", it: "italiano" } as const;

function leerNovedad(datos: FormData): Novedad | string {
  const leer = (idioma: string): Contenido => ({
    // El asunto va en una sola línea.
    asunto: texto(datos, `asunto_${idioma}`, 150).replace(/\s+/g, " "),
    mensaje: texto(datos, `mensaje_${idioma}`, 10_000),
  });
  const es = leer("es");
  if (!es.asunto || !es.mensaje) return "Completá el asunto y el mensaje en español.";
  const novedad: Novedad = { es };
  for (const idioma of ["en", "it"] as const) {
    const c = leer(idioma);
    if (Boolean(c.asunto) !== Boolean(c.mensaje)) return `En ${NOMBRES[idioma]} falta el asunto o el mensaje. Completá los dos o dejá los dos vacíos.`;
    if (c.asunto) novedad[idioma] = c;
  }
  return novedad;
}

export async function accionNovedad(_previo: EstadoNovedad, datos: FormData): Promise<EstadoNovedad> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const admin = await exigirAdmin();
  if (!emailsActivos()) return { ok: false, mensaje: "Los emails todavía no están activados." };

  const novedad = leerNovedad(datos);
  if (typeof novedad === "string") return { ok: false, mensaje: novedad };

  if (datos.get("que") !== "enviar") {
    return (await enviarPrueba(novedad, admin.email))
      ? { ok: true, mensaje: `Te mandé una prueba a ${admin.email}. Fijate cómo quedó antes de enviarla a todas.` }
      : { ok: false, mensaje: "No se pudo mandar la prueba. Probá de nuevo en un rato." };
  }

  const clave = texto(datos, "clave", 60);
  if (!/^[0-9a-f-]{36}$/.test(clave)) return { ok: false, mensaje: "Recargá la página y probá de nuevo." };
  const r = await enviarNovedad(novedad, clave, admin.email);
  revalidatePath("/", "layout");
  switch (r.tipo) {
    case "enviada":
      return { ok: true, enviada: true, mensaje: r.destinatarias === 1 ? "Enviada a 1 persona." : `Enviada a ${r.destinatarias} personas.` };
    case "repetida":
      return { ok: false, enviada: true, mensaje: "Esta novedad ya se había enviado. No se mandó de nuevo." };
    case "sin-suscriptas":
      return { ok: false, mensaje: "Todavía no hay nadie en la lista, así que no se envió nada." };
    case "parcial":
      return {
        ok: false,
        enviada: true,
        mensaje: `No es seguro que haya salido para quienes la reciben en ${r.fallaron.map((i) => NOMBRES[i]).join(" y ")}. No la mandes de nuevo: avisale a Juanma para que lo revise en Resend.`,
      };
    default:
      return { ok: false, mensaje: "No se envió a nadie. Probá de nuevo en un rato." };
  }
}

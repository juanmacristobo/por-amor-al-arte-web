// Últimos posteos de Instagram, con la API oficial de Meta.
//
// Lo usan el sitio (Next) y la tarea programada (worker.ts), que corre fuera de
// Next. Por eso este archivo recibe la base y los archivos como parámetro y no
// importa nada de Next ni "server-only".
//
// El token es la llave que da Meta para leer la cuenta. Dura 60 días y se
// renueva solo. Vive en la tabla `ajustes`, nunca se muestra ni se registra en los logs.
import { eq, inArray, sql } from "drizzle-orm";
import { ajustes } from "@/db/esquema";
import type { BaseDeDatos } from "./db";
import { emailsActivos, resend } from "./resend";
import { EMAIL_REMITENTE, SITIO_URL } from "./config";

export type Recursos = { db: BaseDeDatos; archivos: R2Bucket };
export type Posteo = { id: string; url: string; texto: string };

const API = "https://graph.instagram.com";
const DIA = 24 * 60 * 60 * 1000;
const RENOVAR_CADA = 7 * DIA; // Meta exige que el token tenga al menos 1 día.
const AVISAR_TRAS = 1 * DIA; // Una falla suelta no molesta a nadie.
const REPETIR_AVISO = 3 * DIA;
const CANTIDAD = 4;

const CLAVES = {
  token: "ig_token",
  vence: "ig_vence",
  renovado: "ig_renovado",
  usuario: "ig_usuario",
  posteos: "ig_posteos",
  actualizado: "ig_actualizado",
  error: "ig_error",
  fallaDesde: "ig_falla_desde",
  avisado: "ig_avisado",
  emailAvisos: "ig_email_avisos",
} as const;
type Datos = Record<keyof typeof CLAVES, string>;

// ---------- Guardado ----------

async function leer(db: BaseDeDatos): Promise<Datos> {
  const filas = await db.select().from(ajustes).where(inArray(ajustes.clave, Object.values(CLAVES)));
  return Object.fromEntries(
    Object.entries(CLAVES).map(([nombre, clave]) => [nombre, filas.find((f) => f.clave === clave)?.valor ?? ""]),
  ) as Datos;
}

async function guardar(db: BaseDeDatos, valores: Partial<Datos>) {
  const filas = Object.entries(valores).map(([nombre, valor]) => ({ clave: CLAVES[nombre as keyof Datos], valor }));
  await db
    .insert(ajustes)
    .values(filas)
    .onConflictDoUpdate({
      target: ajustes.clave,
      set: { valor: sql`excluded.valor`, actualizadoEn: sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))` },
    });
}

function leerPosteos(json: string): Posteo[] {
  try {
    return json ? (JSON.parse(json) as Posteo[]) : [];
  } catch {
    return [];
  }
}

/** Para la home. Vacío si nunca se conectó la cuenta. */
export async function posteosGuardados(db: BaseDeDatos): Promise<Posteo[]> {
  const [fila] = await db.select().from(ajustes).where(eq(ajustes.clave, CLAVES.posteos));
  return leerPosteos(fila?.valor ?? "");
}

export const claveFoto = (id: string) => `instagram/${id}.jpg`;
export const urlFoto = (id: string) => `/api/archivos/instagram/${id}.jpg`;

// ---------- Pedidos a Meta ----------

/** El mensaje se muestra en el panel, así que está escrito para una persona. */
class ErrorInstagram extends Error {}

async function pedir(ruta: string, parametros: Record<string, string>): Promise<Record<string, unknown>> {
  let r: Response;
  try {
    r = await fetch(`${API}${ruta}?${new URLSearchParams(parametros)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ErrorInstagram("Instagram no respondió.");
  }
  const datos = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (r.ok) return datos;
  const codigo = (datos.error as { code?: number } | undefined)?.code;
  // Solo el código: la dirección del pedido lleva el token y no puede quedar en los logs.
  console.error("Instagram", ruta, r.status, codigo);
  // 190 = token vencido, revocado o mal copiado.
  if (codigo === 190) throw new ErrorInstagram("Instagram no acepta el token: venció, se anuló o está mal copiado. Hay que generar uno nuevo.");
  throw new ErrorInstagram(`Instagram contestó con un error (${codigo ?? r.status}).`);
}

const mensajeDe = (e: unknown) => {
  if (e instanceof ErrorInstagram) return e.message;
  console.error("Instagram", e instanceof Error ? e.message : e);
  return "Hubo un error inesperado al actualizar Instagram.";
};

type Medio = { id: string; caption?: string; media_type: string; media_url?: string; thumbnail_url?: string; permalink: string };

async function traerPosteos({ db, archivos }: Recursos, token: string) {
  const { data } = await pedir("/me/media", {
    fields: "id,caption,media_type,media_url,thumbnail_url,permalink",
    limit: "12", // Se piden de más por si alguno viene sin imagen.
    access_token: token,
  });

  const posteos: Posteo[] = [];
  for (const m of (data ?? []) as Medio[]) {
    if (posteos.length === CANTIDAD) break;
    const imagen = m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
    if (!imagen || !/^\d+$/.test(m.id) || !m.permalink?.startsWith("https://www.instagram.com/")) continue;
    // Las direcciones de las fotos de Instagram vencen: por eso se copian a R2, una sola vez.
    if (!(await archivos.head(claveFoto(m.id)))) {
      const foto = await fetch(imagen, { signal: AbortSignal.timeout(15_000) }).catch(() => null);
      const tipo = foto?.headers.get("content-type") ?? "";
      if (!foto?.ok || !tipo.startsWith("image/")) continue;
      await archivos.put(claveFoto(m.id), await foto.arrayBuffer(), { httpMetadata: { contentType: tipo } });
    }
    const primeraLinea = (m.caption ?? "").split("\n").find((l) => l.trim()) ?? "";
    posteos.push({ id: m.id, url: m.permalink, texto: primeraLinea.trim().slice(0, 140) });
  }
  if (posteos.length === 0) throw new ErrorInstagram("Instagram no devolvió ningún posteo con foto.");

  await guardar(db, { posteos: JSON.stringify(posteos), actualizado: new Date().toISOString() });

  // Borra las fotos que ya no se muestran.
  const enUso = new Set(posteos.map((p) => claveFoto(p.id)));
  const { objects } = await archivos.list({ prefix: "instagram/" });
  const viejas = objects.map((o) => o.key).filter((k) => !enUso.has(k));
  if (viejas.length) await archivos.delete(viejas);
}

async function renovarToken(db: BaseDeDatos, token: string): Promise<string> {
  const r = await pedir("/refresh_access_token", { grant_type: "ig_refresh_token", access_token: token });
  if (typeof r.access_token !== "string" || typeof r.expires_in !== "number") {
    throw new ErrorInstagram("Instagram no devolvió un token nuevo.");
  }
  const ahora = Date.now();
  await guardar(db, {
    token: r.access_token,
    vence: new Date(ahora + r.expires_in * 1000).toISOString(),
    renovado: new Date(ahora).toISOString(),
  });
  return r.access_token;
}

// ---------- Panel ----------

export type EstadoInstagram = {
  conectado: boolean;
  usuario: string;
  vence: string;
  actualizado: string;
  error: string;
  /** Lleva más de un día fallando: hay que mirarlo. */
  necesitaAtencion: boolean;
  emailAvisos: string;
};

/** Lo que ve el panel. Nunca incluye el token. */
export async function estadoInstagram(db: BaseDeDatos): Promise<EstadoInstagram> {
  const d = await leer(db);
  return {
    conectado: Boolean(d.token),
    usuario: d.usuario,
    vence: d.vence,
    actualizado: d.actualizado,
    error: d.error,
    necesitaAtencion: Boolean(d.fallaDesde) && Date.now() - Date.parse(d.fallaDesde) >= AVISAR_TRAS,
    emailAvisos: d.emailAvisos,
  };
}

export const guardarEmailAvisos = (db: BaseDeDatos, emailAvisos: string) => guardar(db, { emailAvisos });

/** Prueba el token con Meta y recién si sirve lo guarda. Devuelve el nombre de la cuenta. */
export async function conectar(r: Recursos, token: string): Promise<{ ok: true; usuario: string } | { ok: false; mensaje: string }> {
  try {
    const yo = await pedir("/me", { fields: "user_id,username", access_token: token });
    if (typeof yo.username !== "string") throw new ErrorInstagram("Instagram no devolvió el nombre de la cuenta.");
    const ahora = Date.now();
    await guardar(r.db, {
      token,
      usuario: yo.username,
      // Meta no informa el vencimiento de un token recién creado: son 60 días.
      vence: new Date(ahora + 60 * DIA).toISOString(),
      renovado: new Date(ahora).toISOString(),
      error: "",
      fallaDesde: "",
      avisado: "",
    });
    return { ok: true, usuario: yo.username };
  } catch (e) {
    return { ok: false, mensaje: mensajeDe(e) };
  }
}

// ---------- Actualización ----------

/**
 * Renueva el token si hace falta y trae los posteos. La llaman la tarea programada
 * y el botón "Actualizar ahora". Devuelve el error, o null si salió bien.
 */
export async function actualizarInstagram(r: Recursos): Promise<string | null> {
  const d = await leer(r.db);
  if (!d.token) return "Todavía no está conectada la cuenta de Instagram.";

  const errores: string[] = [];
  let token = d.token;
  // Son dos pasos independientes: si falla la renovación, los posteos se actualizan igual.
  if (Date.now() - Date.parse(d.renovado || "1970-01-01") >= RENOVAR_CADA) {
    try {
      token = await renovarToken(r.db, token);
    } catch (e) {
      errores.push(mensajeDe(e));
    }
  }
  try {
    await traerPosteos(r, token);
  } catch (e) {
    errores.push(mensajeDe(e));
  }

  const error = [...new Set(errores)].join(" ");
  if (error) await guardar(r.db, { error, fallaDesde: d.fallaDesde || new Date().toISOString() });
  else if (d.error || d.fallaDesde) await guardar(r.db, { error: "", fallaDesde: "", avisado: "" });
  return error || null;
}

/** Lo que corre solo cada 6 horas (ver worker.ts). */
export async function tareaInstagram(r: Recursos): Promise<void> {
  if (!(await leer(r.db)).token) return;
  const error = await actualizarInstagram(r);
  if (!error) return;

  const d = await leer(r.db);
  const ahora = Date.now();
  if (!emailsActivos() || !d.emailAvisos) return;
  if (ahora - Date.parse(d.fallaDesde) < AVISAR_TRAS) return;
  if (d.avisado && ahora - Date.parse(d.avisado) < REPETIR_AVISO) return;

  const { ok } = await resend("POST", "/emails", {
    from: EMAIL_REMITENTE,
    to: [d.emailAvisos],
    subject: "Por Amor al Arte: Instagram dejó de actualizarse",
    text:
      `El sitio no puede actualizar los posteos de Instagram desde hace más de un día.\n\n${error}\n\n` +
      `El token vence el ${d.vence.slice(0, 10)}. La home sigue mostrando los últimos posteos guardados.\n\n` +
      `Para revisarlo: ${SITIO_URL}/es/admin/ajustes`,
  });
  if (ok) await guardar(r.db, { avisado: new Date(ahora).toISOString() });
}

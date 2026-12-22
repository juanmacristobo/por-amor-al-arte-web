import "server-only";
import { and, count, desc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { diccionarioDe } from "@/app/[lang]/diccionarios";
import { ajustes, novedades, suscriptores } from "@/db/esquema";
import { EMAIL_REMITENTE, SITIO_URL } from "./config";
import { getDB } from "./db";
import { aParrafos, enviarEmail, escapar, plantilla } from "./emails";
import { IDIOMAS, type Idioma } from "./idiomas";
import { emailsActivos, resend } from "./resend";

// Newsletter. El recorrido de una suscripción:
// 1. Deja su email: se guarda sin confirmar y le llega un link.
// 2. Abre el link y confirma: recién ahí entra a la lista de Resend.
// 3. Cada novedad lleva un link de baja que maneja Resend: desde ese momento
//    no le manda nada más. Nuestra base se entera en `sincronizarBajas`.
// En Resend hay una lista ("segment") por idioma.

const ESPERA_MS = 10 * 60 * 1000;
// El plan gratis de Resend manda 100 emails por día. Las confirmaciones usan
// como mucho la mitad, para que siempre queden para los avisos de compra.
const CONFIRMACIONES_POR_DIA = 50;

const claveSegmento = (idioma: Idioma) => `resend_lista_${idioma}`;

// ---------- Alta ----------

export type ResultadoAlta = "ok" | "email" | "error";

export async function pedirAlta(email: string, idioma: Idioma): Promise<ResultadoAlta> {
  if (!emailsActivos()) return "error";
  const db = await getDB();
  const ahora = new Date();

  const [previa] = await db.select().from(suscriptores).where(eq(suscriptores.email, email));
  // Ya le mandamos uno hace un rato: se contesta lo mismo, sin mandar otro. Así
  // nadie puede usar el formulario para llenarle la casilla a otra persona.
  if (previa?.confirmacionEnviadaEn && ahora.getTime() - Date.parse(previa.confirmacionEnviadaEn) < ESPERA_MS) return "ok";

  const hoy = `${ahora.toISOString().slice(0, 10)}T00:00:00.000Z`;
  const [{ n }] = await db.select({ n: count() }).from(suscriptores).where(gte(suscriptores.confirmacionEnviadaEn, hoy));
  if (n >= CONFIRMACIONES_POR_DIA) {
    console.error("Newsletter: se llegó al tope diario de confirmaciones");
    return "error";
  }

  const token = previa?.token ?? crypto.randomUUID();
  await db
    .insert(suscriptores)
    .values({ email, idioma, token, confirmacionEnviadaEn: ahora.toISOString() })
    .onConflictDoUpdate({ target: suscriptores.email, set: { idioma, confirmacionEnviadaEn: ahora.toISOString() } });

  const t = (await diccionarioDe(idioma)).emails;
  const { ok } = await enviarEmail({
    para: email,
    asunto: t.altaAsunto,
    html: plantilla({
      idioma,
      titulo: t.altaTitulo,
      cuerpo: aParrafos(t.altaTexto),
      boton: { texto: t.altaBoton, url: `${SITIO_URL}/${idioma}/novedades/${token}` },
      pie: escapar(t.altaPie),
    }),
  });
  if (ok) return "ok";
  // No salió: se borra la marca de envío para que pueda reintentar enseguida.
  await db.update(suscriptores).set({ confirmacionEnviadaEn: null }).where(eq(suscriptores.email, email));
  return "error";
}

export async function leerSuscripcion(token: string) {
  if (!/^[0-9a-f-]{36}$/.test(token)) return null;
  const db = await getDB();
  const [fila] = await db.select().from(suscriptores).where(eq(suscriptores.token, token));
  return fila ?? null;
}

async function leerSegmentos(): Promise<Partial<Record<Idioma, string>>> {
  const db = await getDB();
  const filas = await db.select().from(ajustes).where(inArray(ajustes.clave, IDIOMAS.map(claveSegmento)));
  return Object.fromEntries(IDIOMAS.map((i) => [i, filas.find((f) => f.clave === claveSegmento(i))?.valor]).filter(([, v]) => v));
}

async function segmentoDe(idioma: Idioma, existentes: Partial<Record<Idioma, string>>): Promise<string | null> {
  if (existentes[idioma]) return existentes[idioma];
  const { ok, datos } = await resend("POST", "/segments", { name: `Novedades (${idioma})` });
  if (!ok || typeof datos.id !== "string") return null;
  const db = await getDB();
  await db
    .insert(ajustes)
    .values({ clave: claveSegmento(idioma), valor: datos.id })
    .onConflictDoUpdate({ target: ajustes.clave, set: { valor: sql`excluded.valor` } });
  return datos.id;
}

/** Confirma y la suma a la lista de Resend. Se puede llamar más de una vez sin problema. */
export async function confirmarAlta(token: string): Promise<boolean> {
  const fila = await leerSuscripcion(token);
  if (!fila) return false;
  const idioma = fila.idioma as Idioma;
  const segmentos = await leerSegmentos();
  const segmento = await segmentoDe(idioma, segmentos);
  if (!segmento) return false;

  const ruta = `/contacts/${encodeURIComponent(fila.email)}`;
  // Si ya existía (por ejemplo, se había dado de baja y volvió), se reactiva.
  const existente = await resend("PATCH", ruta, { unsubscribed: false });
  if (!existente.ok) {
    if (existente.estado !== 404) return false;
    const nuevo = await resend("POST", "/contacts", { email: fila.email, unsubscribed: false });
    if (!nuevo.ok) return false;
  }
  if (!(await resend("POST", `${ruta}/segments/${segmento}`)).ok) return false;
  // Si antes estaba en otro idioma, sale de esa lista para no recibir todo dos veces.
  if (existente.ok) {
    for (const otro of IDIOMAS) {
      if (otro !== idioma && segmentos[otro]) await resend("DELETE", `${ruta}/segments/${segmentos[otro]}`);
    }
  }

  const db = await getDB();
  await db.update(suscriptores).set({ confirmado: true }).where(eq(suscriptores.id, fila.id));
  return true;
}

// ---------- Panel ----------

/** Saca de nuestra base a quienes se dieron de baja desde un email. */
export async function sincronizarBajas(): Promise<void> {
  if (!emailsActivos()) return;
  const bajas: string[] = [];
  let ruta = "/contacts?limit=100";
  // Hasta 1.000 contactos, el tope del plan gratis de Resend.
  for (let pagina = 0; pagina < 10; pagina++) {
    const { ok, datos } = await resend("GET", ruta);
    if (!ok || !Array.isArray(datos.data)) break;
    const lista = datos.data as { id: string; email: string; unsubscribed: boolean }[];
    bajas.push(...lista.filter((c) => c.unsubscribed).map((c) => c.email.toLowerCase()));
    if (!datos.has_more || lista.length === 0) break;
    ruta = `/contacts?limit=100&after=${lista[lista.length - 1].id}`;
  }
  const db = await getDB();
  // Si alguien se dio de baja y hoy pidió volver, su pedido nuevo no se toca.
  const ayer = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  // D1 acepta hasta 100 valores por consulta.
  for (let i = 0; i < bajas.length; i += 90) {
    await db
      .delete(suscriptores)
      .where(
        and(
          inArray(suscriptores.email, bajas.slice(i, i + 90)),
          eq(suscriptores.confirmado, true),
          lt(suscriptores.confirmacionEnviadaEn, ayer),
        ),
      );
  }
}

export async function suscriptasPorIdioma(): Promise<Record<Idioma, number>> {
  const db = await getDB();
  const filas = await db
    .select({ idioma: suscriptores.idioma, n: count() })
    .from(suscriptores)
    .where(eq(suscriptores.confirmado, true))
    .groupBy(suscriptores.idioma);
  const de = (i: Idioma) => filas.find((f) => f.idioma === i)?.n ?? 0;
  return { es: de("es"), en: de("en"), it: de("it") };
}

export async function novedadesEnviadas() {
  const db = await getDB();
  return db.select().from(novedades).orderBy(desc(novedades.id)).limit(20);
}

// ---------- Envío de una novedad ----------

export type Contenido = { asunto: string; mensaje: string };
/** El español siempre está; los otros idiomas solo si se completaron asunto y mensaje. */
export type Novedad = { es: Contenido } & Partial<Record<Idioma, Contenido>>;

async function htmlNovedad(c: Contenido, idioma: Idioma, urlBaja: string) {
  const t = (await diccionarioDe(idioma)).emails;
  return plantilla({
    idioma,
    titulo: c.asunto,
    cuerpo: aParrafos(c.mensaje),
    boton: { texto: t.novedadBoton, url: `${SITIO_URL}/${idioma}` },
    // Las tres llaves las reemplaza Resend por el link de baja de cada persona.
    pie: `${escapar(t.novedadPie)}<br><a href="${urlBaja}" style="color:#7a4a45">${escapar(t.novedadBaja)}</a>`,
  });
}

/** Manda la novedad a una sola dirección, para verla antes. Un email por idioma completado. */
export async function enviarPrueba(novedad: Novedad, para: string): Promise<boolean> {
  for (const idioma of IDIOMAS) {
    const c = novedad[idioma];
    if (!c) continue;
    const html = await htmlNovedad(c, idioma, `${SITIO_URL}/${idioma}`);
    if (!(await enviarEmail({ para, asunto: `[Prueba] ${c.asunto}`, html })).ok) return false;
  }
  return true;
}

export type ResultadoEnvio =
  | { tipo: "enviada"; destinatarias: number }
  | { tipo: "repetida" | "sin-suscriptas" | "error" }
  /** Salió para algunos idiomas, o Resend no contestó y no sabemos. */
  | { tipo: "parcial"; fallaron: Idioma[] };

export async function enviarNovedad(novedad: Novedad, clave: string, admin: string): Promise<ResultadoEnvio> {
  await sincronizarBajas();
  const [cuantas, segmentos] = await Promise.all([suscriptasPorIdioma(), leerSegmentos()]);
  const listas = IDIOMAS.filter((i) => cuantas[i] > 0 && segmentos[i]);
  if (listas.length === 0) return { tipo: "sin-suscriptas" };
  const destinatarias = listas.reduce((total, i) => total + cuantas[i], 0);

  // La clave es única en la base: si el mismo envío llega dos veces, el segundo no inserta nada y se corta acá.
  const db = await getDB();
  const [registro] = await db
    .insert(novedades)
    .values({ clave, asunto: novedad.es.asunto, mensaje: novedad.es.mensaje, destinatarias, enviadaPor: admin })
    .onConflictDoNothing()
    .returning({ id: novedades.id });
  if (!registro) return { tipo: "repetida" };

  const fallaron: Idioma[] = [];
  let quizasSalio = false;
  for (const idioma of listas) {
    const c = novedad[idioma] ?? novedad.es;
    const r = await resend("POST", "/broadcasts", {
      segment_id: segmentos[idioma],
      from: EMAIL_REMITENTE,
      name: c.asunto,
      subject: c.asunto,
      html: await htmlNovedad(c, novedad[idioma] ? idioma : "es", "{{{RESEND_UNSUBSCRIBE_URL}}}"),
      send: true,
    });
    if (r.ok || r.estado === 0) quizasSalio = true;
    if (!r.ok) fallaron.push(idioma);
  }

  if (fallaron.length === 0) return { tipo: "enviada", destinatarias };
  if (quizasSalio) return { tipo: "parcial", fallaron };
  // No salió ninguna: se borra el registro para poder reintentar.
  await db.delete(novedades).where(eq(novedades.id, registro.id));
  return { tipo: "error" };
}

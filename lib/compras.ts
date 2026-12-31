import "server-only";
import { and, asc, count, desc, eq, gte, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { compras, productos, textosProducto } from "@/db/esquema";
import { getDB } from "./db";
import type { Idioma } from "./idiomas";
import { urlPortada } from "./patrones";

export type Compra = typeof compras.$inferSelect;
export type CompraConProducto = Compra & { titulo: string; slug: string; tipo: "patron" | "curso"; portada: string | null };

/** Dirección pública de un producto, según sea patrón o curso. */
export function urlProducto(tipo: "patron" | "curso", slug: string, idioma: Idioma) {
  return `/${idioma}/${tipo === "patron" ? "patrones" : "cursos"}/${slug}`;
}

// ---------- Compras sin cuenta ----------
// Quien compra un patrón sin iniciar sesión recibe un link con una clave secreta. Tener el link
// es tener el acceso, así que la clave es imposible de adivinar (128 bits al azar) y nunca se
// muestra a nadie más que a quien compró y a la admin.

export const claveNueva = () => [...crypto.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, "0")).join("");

/** La clave que llega del navegador, o null si no tiene la forma de una. */
export const leerClave = (valor: unknown) => (typeof valor === "string" && /^[0-9a-f]{32}$/.test(valor) ? valor : null);

/** La página de una compra sin cuenta. Va como "?clave=" porque así las estadísticas de visitas no la guardan. */
export const urlCompraSinCuenta = (clave: string, idioma: Idioma) => `/${idioma}/compra?clave=${clave}`;

export async function compraPorClave(clave: string | null, idioma: Idioma): Promise<CompraConProducto | null> {
  if (!clave) return null;
  const db = await getDB();
  const [compra] = await db.select().from(compras).where(eq(compras.clave, clave));
  return compra ? (await conProducto([compra], idioma))[0] : null;
}

// Freno para robots, porque para esto no hace falta cuenta. Es alto a propósito: nunca tiene que molestar a una clienta.
const SIN_CUENTA_POR_DIA = 200;

export async function topeSinCuenta(): Promise<boolean> {
  const db = await getDB();
  const [{ n }] = await db
    .select({ n: count() })
    .from(compras)
    .where(and(isNotNull(compras.clave), eq(compras.estado, "pendiente"), gte(compras.creadoEn, sql`datetime('now', '-1 day')`)));
  if (n >= SIN_CUENTA_POR_DIA) console.error("Compras sin cuenta: se llegó al tope diario");
  return n >= SIN_CUENTA_POR_DIA;
}

const faltaMandar = and(eq(compras.estado, "aprobada"), isNotNull(compras.clave), isNull(compras.enviadoEn));

/** Para el panel: pagos confirmados de compras sin cuenta a los que falta mandarles el link. La más vieja primero. */
export async function comprasPorMandar() {
  const db = await getDB();
  return conProducto(await db.select().from(compras).where(faltaMandar).orderBy(asc(compras.aprobadaEn)), "es");
}

export async function contarPorMandar() {
  const db = await getDB();
  const [{ n }] = await db.select({ n: count() }).from(compras).where(faltaMandar);
  return n;
}

/** Compra pendiente de esta clienta para este producto, si tiene una. */
export async function compraPendiente(usuarioId: string, productoId: number): Promise<Compra | null> {
  const db = await getDB();
  const [compra] = await db
    .select()
    .from(compras)
    .where(and(eq(compras.usuarioId, usuarioId), eq(compras.productoId, productoId), eq(compras.estado, "pendiente")))
    .orderBy(desc(compras.id))
    .limit(1);
  return compra ?? null;
}

// Le suma a cada compra el título (en el idioma pedido o en español) y el slug del producto.
export async function conProducto(lista: Compra[], idioma: Idioma): Promise<CompraConProducto[]> {
  if (lista.length === 0) return [];
  const db = await getDB();
  const ids = [...new Set(lista.map((c) => c.productoId))];
  const [prods, textos] = await Promise.all([
    db
      .select({ id: productos.id, slug: productos.slug, tipo: productos.tipo, portada: productos.portada })
      .from(productos).where(inArray(productos.id, ids)),
    db.select().from(textosProducto).where(inArray(textosProducto.productoId, ids)),
  ]);
  return lista.map((c) => {
    const p = prods.find((x) => x.id === c.productoId);
    const titulo =
      textos.find((t) => t.productoId === c.productoId && t.idioma === idioma)?.titulo ??
      textos.find((t) => t.productoId === c.productoId && t.idioma === "es")?.titulo ??
      "";
    return { ...c, titulo, slug: p?.slug ?? "", tipo: p?.tipo ?? "patron", portada: urlPortada(p?.portada ?? null) };
  });
}

export async function leerCompra(id: number, idioma: Idioma): Promise<CompraConProducto | null> {
  const db = await getDB();
  const [compra] = await db.select().from(compras).where(eq(compras.id, id));
  if (!compra) return null;
  return (await conProducto([compra], idioma))[0];
}

/** Compras de una clienta, la más nueva primero. */
export async function comprasDe(usuarioId: string, idioma: Idioma): Promise<CompraConProducto[]> {
  const db = await getDB();
  const lista = await db.select().from(compras).where(eq(compras.usuarioId, usuarioId)).orderBy(desc(compras.id));
  return conProducto(lista, idioma);
}

/** Para el panel: las que esperan confirmación y las últimas 50 resueltas, o las que coincidan con la búsqueda. */
export async function comprasPanel(buscar = "") {
  const db = await getDB();
  const numero = /^\d+$/.test(buscar) ? Number(buscar) : null;
  const coincide = !buscar
    ? undefined
    : numero !== null
      ? eq(compras.id, numero)
      : sql`instr(lower(${compras.email}), ${buscar.toLowerCase()}) > 0`;
  const [pendientes, resueltas] = await Promise.all([
    db.select().from(compras).where(eq(compras.estado, "pendiente")).orderBy(desc(compras.id)),
    db
      .select()
      .from(compras)
      .where(and(inArray(compras.estado, ["aprobada", "rechazada", "reembolsada"]), coincide))
      .orderBy(desc(compras.id))
      .limit(50),
  ]);
  return { pendientes: await conProducto(pendientes, "es"), resueltas: await conProducto(resueltas, "es") };
}

/** Para el Inicio del panel: las primeras que esperan confirmación. Van antes las que ya avisaron que pagaron. */
export async function primerasPendientes(cantidad: number) {
  const db = await getDB();
  const lista = await db
    .select()
    .from(compras)
    .where(eq(compras.estado, "pendiente"))
    .orderBy(desc(isNotNull(compras.avisoPagoEn)), desc(compras.id))
    .limit(cantidad);
  return conProducto(lista, "es");
}

/** Fecha y hora en horario de Argentina, por ejemplo "19/12/2026, 14:05". */
export function formatearFecha(iso: string | null, idioma: Idioma = "es") {
  if (!iso) return "";
  const locale = { es: "es-AR", en: "en-US", pt: "pt-BR" }[idioma];
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "short",
    timeStyle: "short",
    hour12: idioma === "en",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date(iso.endsWith("Z") ? iso : `${iso}Z`));
}

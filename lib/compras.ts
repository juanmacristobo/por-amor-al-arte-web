import "server-only";
import { and, desc, eq, inArray, isNotNull, ne, or } from "drizzle-orm";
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
async function conProducto(lista: Compra[], idioma: Idioma): Promise<CompraConProducto[]> {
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

/**
 * Las que esperan a la admin. Una de PayPal recién cuenta cuando la clienta pagó:
 * antes es solo alguien que fue a PayPal y no terminó.
 */
export const esperaConfirmacion = and(
  eq(compras.estado, "pendiente"),
  or(ne(compras.metodo, "paypal"), isNotNull(compras.avisoPagoEn)),
);

/** Para el panel: las pendientes y las últimas 50 ya resueltas. */
export async function comprasPanel() {
  const db = await getDB();
  const [pendientes, resueltas] = await Promise.all([
    db.select().from(compras).where(esperaConfirmacion).orderBy(desc(compras.id)),
    db
      .select()
      .from(compras)
      .where(inArray(compras.estado, ["aprobada", "rechazada", "reembolsada"]))
      .orderBy(desc(compras.id))
      .limit(50),
  ]);
  return { pendientes: await conProducto(pendientes, "es"), resueltas: await conProducto(resueltas, "es") };
}

/** Fecha y hora en horario de Argentina, por ejemplo "19/12/2026, 14:05". */
export function formatearFecha(iso: string | null, idioma: Idioma = "es") {
  if (!iso) return "";
  const locale = { es: "es-AR", en: "en-US", it: "it-IT" }[idioma];
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date(iso.endsWith("Z") ? iso : `${iso}Z`));
}

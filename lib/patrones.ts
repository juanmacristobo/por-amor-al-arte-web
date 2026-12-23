import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, inArray, ne } from "drizzle-orm";
import { bloquesExtra, pdfsPatron, productos, textosProducto } from "@/db/esquema";
import { getDB } from "./db";
import type { Idioma } from "./idiomas";

export type Producto = typeof productos.$inferSelect;
export type TextoProducto = typeof textosProducto.$inferSelect;
export type PdfPatron = typeof pdfsPatron.$inferSelect;
export type BloqueExtra = typeof bloquesExtra.$inferSelect;

// Datos libres del patrón (columna `datos`). Se pueden sumar campos sin tocar la base.
export type DatosPatron = { materiales?: string; aguja?: string; medidas?: string };

export type PatronCompleto = Producto & {
  textos: Partial<Record<Idioma, TextoProducto>>;
  pdfs: Partial<Record<Idioma, PdfPatron>>;
  bloques: BloqueExtra[];
};

/** "Bolso de totora Nº 2" -> "bolso-de-totora-n-2" */
export function crearSlug(texto: string): string {
  return (
    texto
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "patron"
  );
}

/** Devuelve un slug que no use otro producto: "bolso", "bolso-2", "bolso-3"... */
export async function slugLibre(base: string, excepto?: number): Promise<string> {
  const db = await getDB();
  for (let n = 1; n < 100; n++) {
    const candidato = n === 1 ? base : `${base}-${n}`;
    const condicion = excepto
      ? and(eq(productos.slug, candidato), ne(productos.id, excepto))
      : eq(productos.slug, candidato);
    const [existe] = await db.select({ id: productos.id }).from(productos).where(condicion);
    if (!existe) return candidato;
  }
  return `${base}-${crypto.randomUUID().slice(0, 6)}`;
}

function porIdioma<T extends { idioma: string }>(filas: T[]): Partial<Record<Idioma, T>> {
  return Object.fromEntries(filas.map((f) => [f.idioma, f])) as Partial<Record<Idioma, T>>;
}

export async function leerPatron(id: number): Promise<PatronCompleto | null> {
  const db = await getDB();
  const [producto] = await db
    .select()
    .from(productos)
    .where(and(eq(productos.id, id), eq(productos.tipo, "patron")));
  if (!producto) return null;
  const [textos, pdfs, bloques] = await Promise.all([
    db.select().from(textosProducto).where(eq(textosProducto.productoId, id)),
    db.select().from(pdfsPatron).where(eq(pdfsPatron.productoId, id)),
    db.select().from(bloquesExtra).where(eq(bloquesExtra.productoId, id)).orderBy(asc(bloquesExtra.orden), asc(bloquesExtra.id)),
  ]);
  return { ...producto, textos: porIdioma(textos), pdfs: porIdioma(pdfs), bloques };
}

/** Lista para el panel: todos los patrones con su título en español. */
export async function listarPatronesPanel() {
  const db = await getDB();
  return db
    .select({
      id: productos.id,
      slug: productos.slug,
      estado: productos.estado,
      gratis: productos.gratis,
      precioArsCentavos: productos.precioArsCentavos,
      precioUsdCentavos: productos.precioUsdCentavos,
      portada: productos.portada,
      titulo: textosProducto.titulo,
    })
    .from(productos)
    .leftJoin(textosProducto, and(eq(textosProducto.productoId, productos.id), eq(textosProducto.idioma, "es")))
    .where(eq(productos.tipo, "patron"))
    .orderBy(asc(productos.orden), desc(productos.id));
}

/** URL pública de una portada guardada en R2. */
export function urlPortada(clave: string | null): string | null {
  return clave ? `/api/archivos/${clave}` : null;
}

// ---------- Lado público ----------

export type PatronEnLista = {
  id: number;
  slug: string;
  titulo: string;
  portada: string | null;
  gratis: boolean;
  dificultad: Producto["dificultad"];
  precioArsCentavos: number | null;
  precioUsdCentavos: number | null;
};

/** Patrones publicados, con el título en el idioma pedido (o en español si falta). */
export async function listarPatronesPublicos(idioma: Idioma, limite?: number): Promise<PatronEnLista[]> {
  const db = await getDB();
  const consulta = db
    .select()
    .from(productos)
    .where(and(eq(productos.tipo, "patron"), eq(productos.estado, "publicado")))
    .orderBy(asc(productos.orden), desc(productos.id));
  const lista = limite ? await consulta.limit(limite) : await consulta;
  if (lista.length === 0) return [];

  const textos = await db
    .select()
    .from(textosProducto)
    .where(inArray(textosProducto.productoId, lista.map((p) => p.id)));
  const titulo = (id: number) =>
    textos.find((t) => t.productoId === id && t.idioma === idioma)?.titulo ??
    textos.find((t) => t.productoId === id && t.idioma === "es")?.titulo ??
    "";

  return lista.map((p) => ({
    id: p.id,
    slug: p.slug,
    titulo: titulo(p.id),
    portada: urlPortada(p.portada),
    gratis: p.gratis,
    dificultad: p.dificultad,
    precioArsCentavos: p.precioArsCentavos,
    precioUsdCentavos: p.precioUsdCentavos,
  }));
}

// `cache`: los metadatos y la página lo piden en la misma visita, y se consulta una sola vez.
export const leerPatronPorSlug = cache(async (slug: string): Promise<PatronCompleto | null> => {
  const db = await getDB();
  const [fila] = await db
    .select({ id: productos.id })
    .from(productos)
    .where(and(eq(productos.slug, slug), eq(productos.tipo, "patron")));
  return fila ? leerPatron(fila.id) : null;
});

/** El PDF en el idioma pedido; si no hay, el de español; si no, cualquiera. */
export function pdfParaIdioma(patron: PatronCompleto, idioma: Idioma): PdfPatron | null {
  return patron.pdfs[idioma] ?? patron.pdfs.es ?? Object.values(patron.pdfs)[0] ?? null;
}

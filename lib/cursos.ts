import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { clases, modulos, productos, textosProducto } from "@/db/esquema";
import { getDB } from "./db";
import type { Idioma } from "./idiomas";
import { urlPortada, type Producto, type TextoProducto } from "./patrones";

export type Modulo = typeof modulos.$inferSelect;
export type Clase = typeof clases.$inferSelect;
export type ModuloConClases = Modulo & { clases: Clase[] };

export type CursoCompleto = Producto & {
  textos: Partial<Record<Idioma, TextoProducto>>;
  modulos: ModuloConClases[];
};

/** Texto de un campo multi-idioma ({es, en, it}), con el español de respaldo. */
export function enIdioma(valores: Record<string, string>, idioma: Idioma): string {
  return valores[idioma] || valores.es || "";
}

async function completar(producto: Producto): Promise<CursoCompleto> {
  const db = await getDB();
  const [textos, mods] = await Promise.all([
    db.select().from(textosProducto).where(eq(textosProducto.productoId, producto.id)),
    db.select().from(modulos).where(eq(modulos.productoId, producto.id)).orderBy(asc(modulos.orden), asc(modulos.id)),
  ]);
  const lista =
    mods.length === 0
      ? []
      : await db
          .select()
          .from(clases)
          .where(inArray(clases.moduloId, mods.map((m) => m.id)))
          .orderBy(asc(clases.orden), asc(clases.id));
  return {
    ...producto,
    textos: Object.fromEntries(textos.map((t) => [t.idioma, t])) as CursoCompleto["textos"],
    modulos: mods.map((m) => ({ ...m, clases: lista.filter((c) => c.moduloId === m.id) })),
  };
}

export async function leerCurso(id: number): Promise<CursoCompleto | null> {
  const db = await getDB();
  const [producto] = await db
    .select()
    .from(productos)
    .where(and(eq(productos.id, id), eq(productos.tipo, "curso")));
  return producto ? completar(producto) : null;
}

// `cache`: los metadatos y la página lo piden en la misma visita, y se consulta una sola vez.
export const leerCursoPorSlug = cache(async (slug: string): Promise<CursoCompleto | null> => {
  const db = await getDB();
  const [producto] = await db
    .select()
    .from(productos)
    .where(and(eq(productos.slug, slug), eq(productos.tipo, "curso")));
  return producto ? completar(producto) : null;
});

/** Todas las clases del curso en orden, para la navegación anterior/siguiente. */
export function clasesEnOrden(curso: CursoCompleto) {
  return curso.modulos.flatMap((m) => m.clases.map((c) => ({ ...c, modulo: m })));
}

export function resumenCurso(curso: Pick<CursoCompleto, "modulos">) {
  const todas = curso.modulos.flatMap((m) => m.clases);
  return { cantidad: todas.length, minutos: todas.reduce((s, c) => s + (c.minutos ?? 0), 0) };
}

/** Lista para el panel: todos los cursos con su título en español. */
export async function listarCursosPanel() {
  const db = await getDB();
  return db
    .select({
      id: productos.id,
      estado: productos.estado,
      gratis: productos.gratis,
      precioArsCentavos: productos.precioArsCentavos,
      portada: productos.portada,
      titulo: textosProducto.titulo,
    })
    .from(productos)
    .leftJoin(textosProducto, and(eq(textosProducto.productoId, productos.id), eq(textosProducto.idioma, "es")))
    .where(eq(productos.tipo, "curso"))
    .orderBy(asc(productos.orden), desc(productos.id));
}

export type CursoEnLista = {
  id: number;
  slug: string;
  titulo: string;
  resumen: string;
  portada: string | null;
  gratis: boolean;
  dificultad: Producto["dificultad"];
  precioArsCentavos: number | null;
  precioUsdCentavos: number | null;
  cantidadClases: number;
  minutos: number;
};

/** Cursos publicados, con título y primer párrafo en el idioma pedido (o en español). */
export async function listarCursosPublicos(idioma: Idioma, limite?: number): Promise<CursoEnLista[]> {
  const db = await getDB();
  const consulta = db
    .select()
    .from(productos)
    .where(and(eq(productos.tipo, "curso"), eq(productos.estado, "publicado")))
    .orderBy(asc(productos.orden), desc(productos.id));
  const lista = limite ? await consulta.limit(limite) : await consulta;
  if (lista.length === 0) return [];

  const ids = lista.map((p) => p.id);
  const [textos, mods] = await Promise.all([
    db.select().from(textosProducto).where(inArray(textosProducto.productoId, ids)),
    db.select().from(modulos).where(inArray(modulos.productoId, ids)),
  ]);
  const lasClases =
    mods.length === 0
      ? []
      : await db
          .select({ moduloId: clases.moduloId, minutos: clases.minutos })
          .from(clases)
          .where(inArray(clases.moduloId, mods.map((m) => m.id)));

  return lista.map((p) => {
    const t =
      textos.find((x) => x.productoId === p.id && x.idioma === idioma) ??
      textos.find((x) => x.productoId === p.id && x.idioma === "es");
    const deEste = new Set(mods.filter((m) => m.productoId === p.id).map((m) => m.id));
    const suyas = lasClases.filter((c) => deEste.has(c.moduloId));
    return {
      id: p.id,
      slug: p.slug,
      titulo: t?.titulo ?? "",
      resumen: (t?.descripcion ?? "").split(/\n{2,}/)[0].slice(0, 220),
      portada: urlPortada(p.portada),
      gratis: p.gratis,
      dificultad: p.dificultad,
      precioArsCentavos: p.precioArsCentavos,
      precioUsdCentavos: p.precioUsdCentavos,
      cantidadClases: suyas.length,
      minutos: suyas.reduce((s, c) => s + (c.minutos ?? 0), 0),
    };
  });
}

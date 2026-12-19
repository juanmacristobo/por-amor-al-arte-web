"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, eq } from "drizzle-orm";
import { clases, compras, modulos, productos, textosProducto } from "@/db/esquema";
import { exigirAdmin } from "@/lib/admin";
import { getArchivos } from "@/lib/archivos";
import { leerCurso } from "@/lib/cursos";
import { getDB } from "@/lib/db";
import { IDIOMAS } from "@/lib/idiomas";
import { aCentavos, idDe, idiomaPanel, texto, verificar, type Estado } from "@/lib/panel";
import { crearSlug, slugLibre } from "@/lib/patrones";
import { idYouTube } from "@/lib/youtube";

const DIFICULTADES = ["inicial", "intermedio", "avanzado"] as const;

function refrescar() {
  revalidatePath("/", "layout");
}

/** Lee los campos titulo_es, titulo_en, titulo_it (u otro prefijo) en un objeto {es, en, it}. */
function porIdioma(datos: FormData, prefijo: string, max: number) {
  const valores: Record<string, string> = {};
  for (const idioma of IDIOMAS) {
    const v = texto(datos, `${prefijo}_${idioma}`, max);
    if (v) valores[idioma] = v;
  }
  return valores;
}

// ---------- Curso ----------

export async function crearCurso(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const titulo = texto(datos, "titulo", 120);
  if (!titulo) return { ok: false, mensaje: "Escribí el nombre del curso." };

  const db = await getDB();
  const slug = await slugLibre(crearSlug(titulo));
  const [nuevo] = await db.insert(productos).values({ tipo: "curso", slug }).returning({ id: productos.id });
  await db.insert(textosProducto).values({ productoId: nuevo.id, idioma: "es", titulo, revisado: true });
  // Un primer módulo vacío, así ya se pueden cargar clases.
  await db.insert(modulos).values({ productoId: nuevo.id, orden: 0, titulo: { es: "Módulo 1" } });
  refrescar();
  redirect(`/${idiomaPanel(datos)}/admin/cursos/${nuevo.id}`);
}

export async function guardarCurso(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const id = idDe(datos);
  if (!id) return { ok: false, mensaje: "No encontré ese curso." };

  const tituloEs = texto(datos, "titulo_es", 120);
  if (!tituloEs) return { ok: false, mensaje: "El nombre en español no puede quedar vacío." };
  const precioArs = aCentavos(texto(datos, "precio_ars"));
  const precioUsd = aCentavos(texto(datos, "precio_usd"));
  if (precioArs === "error" || precioUsd === "error") {
    return { ok: false, mensaje: "Revisá los precios: escribí solo números, por ejemplo 24000 o 25,50." };
  }
  const dificultad = String(datos.get("dificultad") ?? "");

  const db = await getDB();
  await db
    .update(productos)
    .set({
      slug: await slugLibre(crearSlug(texto(datos, "slug", 80) || tituloEs), id),
      gratis: datos.get("gratis") === "on",
      precioArsCentavos: precioArs,
      precioUsdCentavos: precioUsd,
      dificultad: DIFICULTADES.includes(dificultad as (typeof DIFICULTADES)[number])
        ? (dificultad as (typeof DIFICULTADES)[number])
        : null,
      categoria: texto(datos, "categoria", 60) || null,
      actualizadoEn: new Date().toISOString(),
    })
    .where(and(eq(productos.id, id), eq(productos.tipo, "curso")));

  for (const idioma of IDIOMAS) {
    const titulo = texto(datos, `titulo_${idioma}`, 120);
    const descripcion = texto(datos, `descripcion_${idioma}`);
    const condicion = and(eq(textosProducto.productoId, id), eq(textosProducto.idioma, idioma));
    if (!titulo) {
      await db.delete(textosProducto).where(condicion);
      continue;
    }
    await db
      .insert(textosProducto)
      .values({ productoId: id, idioma, titulo, descripcion, revisado: true })
      .onConflictDoUpdate({
        target: [textosProducto.productoId, textosProducto.idioma],
        set: { titulo, descripcion, revisado: true },
      });
  }
  refrescar();
  return { ok: true, mensaje: "Cambios guardados." };
}

export async function cambiarEstadoCurso(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const id = idDe(datos);
  const curso = id ? await leerCurso(id) : null;
  if (!curso) return { ok: false, mensaje: "No encontré ese curso." };

  const db = await getDB();
  if (curso.estado === "publicado") {
    await db.update(productos).set({ estado: "borrador" }).where(eq(productos.id, curso.id));
    refrescar();
    return { ok: true, mensaje: "Listo: el curso ya no se ve en el sitio." };
  }

  const faltan: string[] = [];
  if (!curso.textos.es?.titulo) faltan.push("el nombre en español");
  if (!curso.portada) faltan.push("la foto de portada");
  if (!curso.modulos.some((m) => m.clases.some((c) => c.youtubeId))) faltan.push("al menos una clase con video");
  if (!curso.gratis && (!curso.precioArsCentavos || !curso.precioUsdCentavos)) {
    faltan.push("los precios en pesos y en dólares (o marcarlo como gratis)");
  }
  if (faltan.length > 0) return { ok: false, mensaje: `Para publicarlo falta: ${faltan.join(", ")}.` };

  await db.update(productos).set({ estado: "publicado" }).where(eq(productos.id, curso.id));
  refrescar();
  return { ok: true, mensaje: "¡Publicado! Ya se ve en el sitio." };
}

export async function borrarCurso(datos: FormData): Promise<void> {
  await exigirAdmin();
  const id = idDe(datos);
  const curso = id ? await leerCurso(id) : null;
  if (!curso) return;

  const db = await getDB();
  const [{ n }] = await db.select({ n: count() }).from(compras).where(eq(compras.productoId, curso.id));
  if (n > 0) throw new Error("Este curso tiene compras: ocultalo en lugar de borrarlo.");

  const claves = [
    ...curso.modulos.flatMap((m) => m.clases.map((c) => c.materialClaveR2)),
    curso.portada,
  ].filter((c): c is string => !!c);
  await db.delete(productos).where(eq(productos.id, curso.id)); // textos, módulos y clases se borran en cascada
  if (claves.length > 0) await (await getArchivos()).delete(claves);
  refrescar();
  redirect(`/${idiomaPanel(datos)}/admin/cursos`);
}

// ---------- Módulos ----------

export async function agregarModulo(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const id = idDe(datos);
  const titulo = texto(datos, "titulo_es", 150);
  if (!id) return { ok: false, mensaje: "No encontré ese curso." };
  if (!titulo) return { ok: false, mensaje: "Escribí el nombre del módulo." };

  const db = await getDB();
  const [{ n }] = await db.select({ n: count() }).from(modulos).where(eq(modulos.productoId, id));
  await db.insert(modulos).values({ productoId: id, orden: n, titulo: { es: titulo } });
  refrescar();
  return { ok: true, mensaje: "Módulo agregado." };
}

export async function renombrarModulo(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const modulo = idDe(datos, "modulo");
  const titulo = porIdioma(datos, "titulo", 150);
  if (!modulo) return { ok: false, mensaje: "No encontré ese módulo." };
  if (!titulo.es) return { ok: false, mensaje: "El nombre en español no puede quedar vacío." };

  const db = await getDB();
  await db.update(modulos).set({ titulo }).where(eq(modulos.id, modulo));
  refrescar();
  return { ok: true, mensaje: "Guardado." };
}

export async function borrarModulo(datos: FormData): Promise<void> {
  await exigirAdmin();
  const modulo = idDe(datos, "modulo");
  if (!modulo) return;
  const db = await getDB();
  const materiales = await db
    .select({ clave: clases.materialClaveR2 })
    .from(clases)
    .where(eq(clases.moduloId, modulo));
  await db.delete(modulos).where(eq(modulos.id, modulo)); // sus clases se borran en cascada
  const claves = materiales.map((m) => m.clave).filter((c): c is string => !!c);
  if (claves.length > 0) await (await getArchivos()).delete(claves);
  refrescar();
}

/** Sube o baja un módulo (o una clase dentro de su módulo) un lugar. */
export async function mover(datos: FormData): Promise<void> {
  await exigirAdmin();
  const id = idDe(datos);
  const curso = id ? await leerCurso(id) : null;
  if (!curso) return;
  const paso = datos.get("direccion") === "arriba" ? -1 : 1;
  const db = await getDB();

  const modulo = idDe(datos, "modulo");
  const clase = idDe(datos, "clase");

  if (clase) {
    const suyo = curso.modulos.find((m) => m.clases.some((c) => c.id === clase));
    if (!suyo) return;
    const lista = [...suyo.clases];
    const i = lista.findIndex((c) => c.id === clase);
    const j = i + paso;
    if (j < 0 || j >= lista.length) return;
    [lista[i], lista[j]] = [lista[j], lista[i]];
    await Promise.all(lista.map((c, orden) => db.update(clases).set({ orden }).where(eq(clases.id, c.id))));
  } else if (modulo) {
    const lista = [...curso.modulos];
    const i = lista.findIndex((m) => m.id === modulo);
    const j = i + paso;
    if (i < 0 || j < 0 || j >= lista.length) return;
    [lista[i], lista[j]] = [lista[j], lista[i]];
    await Promise.all(lista.map((m, orden) => db.update(modulos).set({ orden }).where(eq(modulos.id, m.id))));
  }
  refrescar();
}

// ---------- Clases ----------

function leerMinutos(datos: FormData): number | null | "error" {
  const valor = texto(datos, "minutos", 10);
  if (!valor) return null;
  const n = Number(valor.replace(",", "."));
  return Number.isFinite(n) && n >= 0 && n < 1000 ? Math.round(n) : "error";
}

export async function agregarClase(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const modulo = idDe(datos, "modulo");
  const titulo = texto(datos, "titulo_es", 150);
  if (!modulo) return { ok: false, mensaje: "No encontré ese módulo." };
  if (!titulo) return { ok: false, mensaje: "Escribí el nombre de la clase." };

  const link = texto(datos, "video", 300);
  const youtubeId = link ? idYouTube(link) : null;
  if (link && !youtubeId) return { ok: false, mensaje: "No reconozco ese link de YouTube. Copialo desde «Compartir» en YouTube." };
  const minutos = leerMinutos(datos);
  if (minutos === "error") return { ok: false, mensaje: "La duración tiene que ser un número de minutos, por ejemplo 25." };

  const db = await getDB();
  const [{ n }] = await db.select({ n: count() }).from(clases).where(eq(clases.moduloId, modulo));
  await db.insert(clases).values({ moduloId: modulo, orden: n, titulo: { es: titulo }, youtubeId, minutos });
  refrescar();
  return { ok: true, mensaje: "Clase agregada." };
}

export async function editarClase(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const clase = idDe(datos, "clase");
  const titulo = porIdioma(datos, "titulo", 150);
  if (!clase) return { ok: false, mensaje: "No encontré esa clase." };
  if (!titulo.es) return { ok: false, mensaje: "El nombre en español no puede quedar vacío." };

  const link = texto(datos, "video", 300);
  const youtubeId = link ? idYouTube(link) : null;
  if (link && !youtubeId) return { ok: false, mensaje: "No reconozco ese link de YouTube. Copialo desde «Compartir» en YouTube." };
  const minutos = leerMinutos(datos);
  if (minutos === "error") return { ok: false, mensaje: "La duración tiene que ser un número de minutos, por ejemplo 25." };

  const db = await getDB();
  await db
    .update(clases)
    .set({ titulo, descripcion: porIdioma(datos, "descripcion", 5000), youtubeId, minutos })
    .where(eq(clases.id, clase));
  refrescar();
  return { ok: true, mensaje: "Cambios guardados." };
}

export async function borrarClase(datos: FormData): Promise<void> {
  await exigirAdmin();
  const clase = idDe(datos, "clase");
  if (!clase) return;
  const db = await getDB();
  const [fila] = await db.select({ clave: clases.materialClaveR2 }).from(clases).where(eq(clases.id, clase));
  await db.delete(clases).where(eq(clases.id, clase));
  if (fila?.clave) await (await getArchivos()).delete(fila.clave);
  refrescar();
  const id = idDe(datos);
  if (id && datos.get("volver")) redirect(`/${idiomaPanel(datos)}/admin/cursos/${id}`);
}

export async function borrarMaterial(datos: FormData): Promise<void> {
  await exigirAdmin();
  const clase = idDe(datos, "clase");
  if (!clase) return;
  const db = await getDB();
  const [fila] = await db.select({ clave: clases.materialClaveR2 }).from(clases).where(eq(clases.id, clase));
  if (!fila?.clave) return;
  await db.update(clases).set({ materialClaveR2: null }).where(eq(clases.id, clase));
  await (await getArchivos()).delete(fila.clave);
  refrescar();
}

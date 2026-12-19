"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, eq } from "drizzle-orm";
import { bloquesExtra, compras, pdfsPatron, productos, textosProducto } from "@/db/esquema";
import { exigirAdmin, SinPermiso } from "@/lib/admin";
import { getArchivos } from "@/lib/archivos";
import { getDB } from "@/lib/db";
import { IDIOMAS, esIdioma } from "@/lib/idiomas";
import { crearSlug, leerPatron, slugLibre, type DatosPatron } from "@/lib/patrones";
import { idYouTube } from "@/lib/youtube";

export type Estado = { ok: boolean; mensaje: string } | null;

const DIFICULTADES = ["inicial", "intermedio", "avanzado"] as const;

async function verificar(): Promise<Estado> {
  try {
    await exigirAdmin();
    return null;
  } catch (e) {
    if (e instanceof SinPermiso) return { ok: false, mensaje: e.message };
    throw e;
  }
}

const texto = (datos: FormData, campo: string, max = 5000) => String(datos.get(campo) ?? "").trim().slice(0, max);
const idDe = (datos: FormData, campo = "id") => {
  const n = Number(datos.get(campo));
  return Number.isInteger(n) && n > 0 ? n : null;
};
const idiomaPanel = (datos: FormData) => {
  const i = String(datos.get("idioma") ?? "");
  return esIdioma(i) ? i : "es";
};

/** "9.500" o "9500" -> 950000 centavos; "10,50" -> 1050. Vacío -> null. */
function aCentavos(valor: string): number | null | "error" {
  const limpio = valor.replace(/\s/g, "");
  if (!limpio) return null;
  // Formato argentino: punto de miles y coma decimal.
  const normal = limpio.includes(",") ? limpio.replace(/\./g, "").replace(",", ".") : limpio.replace(/\.(?=\d{3}(\D|$))/g, "");
  const numero = Number(normal);
  if (!Number.isFinite(numero) || numero < 0) return "error";
  return Math.round(numero * 100);
}

function refrescar() {
  revalidatePath("/", "layout");
}

// ---------- Crear ----------

export async function crearPatron(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const titulo = texto(datos, "titulo", 120);
  if (!titulo) return { ok: false, mensaje: "Escribí el nombre del patrón." };

  const db = await getDB();
  const slug = await slugLibre(crearSlug(titulo));
  const [nuevo] = await db.insert(productos).values({ tipo: "patron", slug }).returning({ id: productos.id });
  await db.insert(textosProducto).values({ productoId: nuevo.id, idioma: "es", titulo, revisado: true });
  refrescar();
  redirect(`/${idiomaPanel(datos)}/admin/patrones/${nuevo.id}`);
}

// ---------- Guardar datos y textos ----------

export async function guardarPatron(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const id = idDe(datos);
  if (!id) return { ok: false, mensaje: "No encontré ese patrón." };

  const tituloEs = texto(datos, "titulo_es", 120);
  if (!tituloEs) return { ok: false, mensaje: "El nombre en español no puede quedar vacío." };

  const gratis = datos.get("gratis") === "on";
  const precioArs = aCentavos(texto(datos, "precio_ars"));
  const precioUsd = aCentavos(texto(datos, "precio_usd"));
  if (precioArs === "error" || precioUsd === "error") {
    return { ok: false, mensaje: "Revisá los precios: escribí solo números, por ejemplo 9500 o 10,50." };
  }

  const dificultad = String(datos.get("dificultad") ?? "");
  const slugPedido = crearSlug(texto(datos, "slug", 80) || tituloEs);
  const datosLibres: DatosPatron = {
    materiales: texto(datos, "materiales", 1000) || undefined,
    aguja: texto(datos, "aguja", 100) || undefined,
    medidas: texto(datos, "medidas", 300) || undefined,
  };

  const db = await getDB();
  await db
    .update(productos)
    .set({
      slug: await slugLibre(slugPedido, id),
      gratis,
      precioArsCentavos: precioArs,
      precioUsdCentavos: precioUsd,
      dificultad: DIFICULTADES.includes(dificultad as (typeof DIFICULTADES)[number])
        ? (dificultad as (typeof DIFICULTADES)[number])
        : null,
      categoria: texto(datos, "categoria", 60) || null,
      datos: datosLibres,
      actualizadoEn: new Date().toISOString(),
    })
    .where(and(eq(productos.id, id), eq(productos.tipo, "patron")));

  // Textos por idioma: si el nombre queda vacío en inglés o italiano, se borra esa traducción.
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

// ---------- Publicar u ocultar ----------

export async function cambiarEstado(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const id = idDe(datos);
  const patron = id ? await leerPatron(id) : null;
  if (!patron) return { ok: false, mensaje: "No encontré ese patrón." };

  const db = await getDB();
  if (patron.estado === "publicado") {
    await db.update(productos).set({ estado: "borrador" }).where(eq(productos.id, patron.id));
    refrescar();
    return { ok: true, mensaje: "Listo: el patrón ya no se ve en el sitio." };
  }

  // Antes de publicar, revisar que no falte nada importante.
  const faltan: string[] = [];
  if (!patron.textos.es?.titulo) faltan.push("el nombre en español");
  if (!patron.portada) faltan.push("la foto de portada");
  if (Object.keys(patron.pdfs).length === 0) faltan.push("al menos un PDF");
  if (!patron.gratis && (!patron.precioArsCentavos || !patron.precioUsdCentavos)) {
    faltan.push("los precios en pesos y en dólares (o marcarlo como gratis)");
  }
  if (faltan.length > 0) return { ok: false, mensaje: `Para publicarlo falta: ${faltan.join(", ")}.` };

  await db.update(productos).set({ estado: "publicado" }).where(eq(productos.id, patron.id));
  refrescar();
  return { ok: true, mensaje: "¡Publicado! Ya se ve en el sitio." };
}

// ---------- PDFs ----------

export async function borrarPdf(datos: FormData): Promise<void> {
  await exigirAdmin();
  const id = idDe(datos);
  const idioma = String(datos.get("idioma_pdf") ?? "");
  if (!id || !esIdioma(idioma)) return;

  const db = await getDB();
  const condicion = and(eq(pdfsPatron.productoId, id), eq(pdfsPatron.idioma, idioma));
  const [pdf] = await db.select().from(pdfsPatron).where(condicion);
  if (!pdf) return;
  await db.delete(pdfsPatron).where(condicion);
  await (await getArchivos()).delete(pdf.claveR2);
  refrescar();
}

// ---------- Borrar el patrón entero ----------

export async function borrarPatron(datos: FormData): Promise<void> {
  await exigirAdmin();
  const id = idDe(datos);
  const patron = id ? await leerPatron(id) : null;
  if (!patron) return;

  const db = await getDB();
  // Si alguien lo compró, no se puede borrar (perdería el acceso). Se oculta en su lugar.
  const [{ n }] = await db.select({ n: count() }).from(compras).where(eq(compras.productoId, patron.id));
  if (n > 0) throw new Error("Este patrón tiene compras: ocultalo en lugar de borrarlo.");

  const claves = [...Object.values(patron.pdfs).map((p) => p!.claveR2), ...(patron.portada ? [patron.portada] : [])];
  await db.delete(productos).where(eq(productos.id, patron.id)); // textos, PDFs y bloques se borran en cascada
  if (claves.length > 0) await (await getArchivos()).delete(claves);
  refrescar();
  redirect(`/${idiomaPanel(datos)}/admin/patrones`);
}

// ---------- Material extra (bloques) ----------

export async function agregarBloque(_previo: Estado, datos: FormData): Promise<Estado> {
  const sinPermiso = await verificar();
  if (sinPermiso) return sinPermiso;
  const id = idDe(datos);
  if (!id) return { ok: false, mensaje: "No encontré ese patrón." };

  const tipo = String(datos.get("tipo") ?? "");
  const titulo: Record<string, string> = {};
  const contenido: Record<string, string> = {};
  for (const idioma of IDIOMAS) {
    const t = texto(datos, `titulo_${idioma}`, 150);
    const c = texto(datos, `contenido_${idioma}`);
    if (t) titulo[idioma] = t;
    if (c) contenido[idioma] = c;
  }

  let valor: string | null = null;
  if (tipo === "video") {
    valor = idYouTube(texto(datos, "valor", 300));
    if (!valor) return { ok: false, mensaje: "Pegá el link del video de YouTube (por ejemplo https://youtu.be/...)." };
  } else if (tipo === "link") {
    const url = texto(datos, "valor", 500);
    if (!/^https?:\/\/\S+$/i.test(url)) return { ok: false, mensaje: "Pegá un link completo, que empiece con https://" };
    if (!titulo.es) return { ok: false, mensaje: "Escribí cómo se va a llamar el link." };
    valor = url;
  } else if (tipo === "texto") {
    if (!contenido.es) return { ok: false, mensaje: "Escribí el texto en español." };
  } else {
    return { ok: false, mensaje: "Elegí qué querés agregar." };
  }

  const db = await getDB();
  const [{ n }] = await db.select({ n: count() }).from(bloquesExtra).where(eq(bloquesExtra.productoId, id));
  await db.insert(bloquesExtra).values({ productoId: id, tipo, titulo, contenido, valor, orden: n });
  refrescar();
  return { ok: true, mensaje: "Agregado." };
}

export async function borrarBloque(datos: FormData): Promise<void> {
  await exigirAdmin();
  const bloque = idDe(datos, "bloque");
  if (!bloque) return;
  const db = await getDB();
  await db.delete(bloquesExtra).where(eq(bloquesExtra.id, bloque));
  refrescar();
}

/** Sube o baja un bloque un lugar, intercambiándolo con el vecino. */
export async function moverBloque(datos: FormData): Promise<void> {
  await exigirAdmin();
  const id = idDe(datos);
  const bloque = idDe(datos, "bloque");
  const direccion = datos.get("direccion") === "arriba" ? -1 : 1;
  const patron = id ? await leerPatron(id) : null;
  if (!patron || !bloque) return;

  const lista = patron.bloques;
  const i = lista.findIndex((b) => b.id === bloque);
  const j = i + direccion;
  if (i < 0 || j < 0 || j >= lista.length) return;
  [lista[i], lista[j]] = [lista[j], lista[i]];

  const db = await getDB();
  await Promise.all(lista.map((b, orden) => db.update(bloquesExtra).set({ orden }).where(eq(bloquesExtra.id, b.id))));
  refrescar();
}

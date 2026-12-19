import { and, eq } from "drizzle-orm";
import { clases, modulos, pdfsPatron, productos } from "@/db/esquema";
import { exigirAdmin, SinPermiso } from "@/lib/admin";
import { UMBRAL_FRENO, espacioUsado, getArchivos } from "@/lib/archivos";
import { getDB } from "@/lib/db";
import { esIdioma } from "@/lib/idiomas";

// Subida de archivos del panel. El navegador manda el archivo crudo en el cuerpo
// (PUT) y los datos en la URL: ?tipo=pdf|portada&producto=12&idioma=es&nombre=...
// Todo se verifica acá: que sea la admin, que haya espacio y que el archivo sea del tipo correcto.

const TIPOS_IMAGEN: Record<string, string> = { "image/jpeg": "jpg", "image/webp": "webp", "image/png": "png" };

function error(mensaje: string, estado = 400) {
  return Response.json({ ok: false, mensaje }, { status: estado });
}

// R2 exige saber cuánto pesa lo que recibe. Al pasar por el proxy de Next el cuerpo
// pierde ese dato, así que se lo volvemos a dar con un FixedLengthStream (de Cloudflare),
// sin cargar el archivo entero en memoria.
function conLargo(cuerpo: ReadableStream, bytes: number) {
  const { readable, writable } = new FixedLengthStream(bytes);
  void cuerpo.pipeTo(writable).catch(() => {});
  return readable;
}

export async function PUT(request: Request) {
  try {
    return await subir(request);
  } catch (e) {
    // Queda en los registros del Worker (Cloudflare → Observability) y la admin ve un aviso claro.
    console.error("Error al subir un archivo", e);
    return error("Hubo un problema en el servidor al guardar el archivo. Probá de nuevo en un rato.", 500);
  }
}

async function subir(request: Request) {
  try {
    await exigirAdmin();
  } catch (e) {
    if (e instanceof SinPermiso) return error(e.message, 403);
    throw e;
  }

  const url = new URL(request.url);
  const tipo = url.searchParams.get("tipo");
  const productoId = Number(url.searchParams.get("producto"));
  const idioma = url.searchParams.get("idioma") ?? "";
  const nombre = (url.searchParams.get("nombre") ?? "archivo").slice(0, 120);
  const tipoContenido = request.headers.get("content-type") ?? "";
  const bytes = Number(request.headers.get("content-length") ?? 0);

  if (!Number.isInteger(productoId)) return error("Falta el producto.");
  if (!request.body || bytes <= 0) return error("El archivo está vacío.");

  const db = await getDB();
  const [producto] = await db.select({ id: productos.id, portada: productos.portada }).from(productos).where(eq(productos.id, productoId));
  if (!producto) return error("No encontré ese patrón o curso.", 404);

  // Freno de espacio: nunca pasar el plan gratis de R2.
  if ((await espacioUsado()) + bytes > UMBRAL_FRENO) {
    return error("No hay más espacio para archivos. Borrá PDFs o patrones que ya no uses y probá de nuevo.", 409);
  }

  const archivos = await getArchivos();
  const sello = Date.now().toString(36);

  if (tipo === "pdf") {
    if (!esIdioma(idioma)) return error("Falta el idioma del PDF.");
    if (tipoContenido !== "application/pdf") return error("El archivo tiene que ser un PDF.");

    const clave = `patrones/${productoId}/${idioma}-${sello}.pdf`;
    await archivos.put(clave, conLargo(request.body, bytes), { httpMetadata: { contentType: "application/pdf" } });

    const condicion = and(eq(pdfsPatron.productoId, productoId), eq(pdfsPatron.idioma, idioma));
    const [anterior] = await db.select().from(pdfsPatron).where(condicion);
    if (anterior) {
      await db.update(pdfsPatron).set({ claveR2: clave, nombreArchivo: nombre, bytes }).where(condicion);
      await archivos.delete(anterior.claveR2);
    } else {
      await db.insert(pdfsPatron).values({ productoId, idioma, claveR2: clave, nombreArchivo: nombre, bytes });
    }
    return Response.json({ ok: true });
  }

  if (tipo === "material") {
    // Material de una clase de curso (un PDF). Se verifica que la clase sea de este curso.
    if (tipoContenido !== "application/pdf") return error("El material tiene que ser un PDF.");
    const claseId = Number(url.searchParams.get("clase"));
    const [clase] = Number.isInteger(claseId)
      ? await db
          .select({ id: clases.id, clave: clases.materialClaveR2 })
          .from(clases)
          .innerJoin(modulos, eq(modulos.id, clases.moduloId))
          .where(and(eq(clases.id, claseId), eq(modulos.productoId, productoId)))
      : [];
    if (!clase) return error("No encontré esa clase.", 404);

    const clave = `cursos/${productoId}/clase-${clase.id}-${sello}.pdf`;
    await archivos.put(clave, conLargo(request.body, bytes), { httpMetadata: { contentType: "application/pdf" } });
    await db.update(clases).set({ materialClaveR2: clave }).where(eq(clases.id, clase.id));
    if (clase.clave) await archivos.delete(clase.clave);
    return Response.json({ ok: true });
  }

  if (tipo === "portada") {
    const extension = TIPOS_IMAGEN[tipoContenido];
    if (!extension) return error("La portada tiene que ser una foto (JPG, PNG o WebP).");

    const clave = `portadas/${productoId}-${sello}.${extension}`;
    await archivos.put(clave, conLargo(request.body, bytes), { httpMetadata: { contentType: tipoContenido } });
    await db.update(productos).set({ portada: clave }).where(eq(productos.id, productoId));
    if (producto.portada) await archivos.delete(producto.portada);
    return Response.json({ ok: true });
  }

  return error("Tipo de archivo desconocido.");
}

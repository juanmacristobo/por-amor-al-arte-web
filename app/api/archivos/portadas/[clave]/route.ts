import { getArchivos } from "@/lib/archivos";

// Sirve las fotos de portada guardadas en R2. Son públicas (se ven en el catálogo),
// pero solo esta carpeta: los PDFs nunca salen por acá.
// El nombre de cada portada cambia cuando se reemplaza, así que se puede guardar en caché un año.
export async function GET(_request: Request, { params }: RouteContext<"/api/archivos/portadas/[clave]">) {
  const { clave } = await params;
  if (!/^[\w.-]+$/.test(clave)) return new Response("No encontrado", { status: 404 });

  const archivos = await getArchivos();
  const objeto = await archivos.get(`portadas/${clave}`);
  if (!objeto) return new Response("No encontrado", { status: 404 });

  return new Response(objeto.body, {
    headers: {
      "Content-Type": objeto.httpMetadata?.contentType ?? "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: objeto.httpEtag,
    },
  });
}

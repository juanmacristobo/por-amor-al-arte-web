import { getArchivos } from "@/lib/archivos";
import { claveFoto } from "@/lib/instagram";

// Fotos de los últimos posteos de Instagram, copiadas a R2. Son públicas.
// Solo sale lo que está en la carpeta instagram/.
export async function GET(_request: Request, { params }: RouteContext<"/api/archivos/instagram/[clave]">) {
  const id = (await params).clave.match(/^(\d+)\.jpg$/)?.[1];
  const objeto = id ? await (await getArchivos()).get(claveFoto(id)) : null;
  if (!objeto) return new Response("No encontrado", { status: 404 });

  return new Response(objeto.body, {
    headers: {
      "Content-Type": objeto.httpMetadata?.contentType ?? "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      ETag: objeto.httpEtag,
    },
  });
}

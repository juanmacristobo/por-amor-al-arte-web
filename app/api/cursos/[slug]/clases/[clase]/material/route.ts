import { accesoA, registrarUso } from "@/lib/acceso";
import { getArchivos } from "@/lib/archivos";
import { clasesEnOrden, leerCursoPorSlug } from "@/lib/cursos";

// Entrega el PDF de material de una clase solo a quien tiene acceso al curso.
// La marca de agua con el email la pone el navegador al descargarlo (ver lib/marcaAgua.ts).
export async function GET(_request: Request, { params }: RouteContext<"/api/cursos/[slug]/clases/[clase]/material">) {
  const { slug, clase: claseTexto } = await params;
  const curso = await leerCursoPorSlug(slug);
  if (!curso) return new Response("No encontrado", { status: 404 });

  const acceso = await accesoA(curso);
  if (curso.estado !== "publicado" && !(acceso.puede && acceso.motivo === "admin")) {
    return new Response("No encontrado", { status: 404 });
  }
  if (!acceso.puede) {
    return new Response(acceso.motivo === "sin-sesion" ? "Iniciá sesión" : "Sin acceso", {
      status: acceso.motivo === "sin-sesion" ? 401 : 403,
    });
  }

  const clase = clasesEnOrden(curso).find((c) => c.id === Number(claseTexto));
  if (!clase?.materialClaveR2) return new Response("Esta clase no tiene material", { status: 404 });

  const objeto = await (await getArchivos()).get(clase.materialClaveR2);
  if (!objeto) return new Response("No encontrado", { status: 404 });

  await registrarUso(acceso, "descargado");

  return new Response(objeto.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(objeto.size),
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

import { accesoA, registrarUso } from "@/lib/acceso";
import { getArchivos } from "@/lib/archivos";
import { leerClave } from "@/lib/compras";
import { IDIOMA_BASE, esIdioma } from "@/lib/idiomas";
import { crearSlug, leerPatronPorSlug, pdfParaIdioma } from "@/lib/patrones";

// Entrega el PDF de un patrón solo a quien tiene acceso:
// la admin, cualquiera con sesión si es gratis, o quien lo compró.
// ?idioma=es|en|pt elige el idioma; ?descargar=1 lo baja como archivo;
// ?clave= es la del link de una compra sin cuenta.
export async function GET(request: Request, { params }: RouteContext<"/api/patrones/[slug]/pdf">) {
  const { slug } = await params;
  const patron = await leerPatronPorSlug(slug);
  if (!patron) return new Response("No encontrado", { status: 404 });

  const url = new URL(request.url);
  const acceso = await accesoA(patron, leerClave(url.searchParams.get("clave")));
  // Los borradores solo los ve la admin; para el resto, como si no existieran.
  if (patron.estado !== "publicado" && !(acceso.puede && acceso.motivo === "admin")) {
    return new Response("No encontrado", { status: 404 });
  }
  if (!acceso.puede) {
    return new Response(acceso.motivo === "sin-sesion" ? "Iniciá sesión" : "Sin acceso", {
      status: acceso.motivo === "sin-sesion" ? 401 : 403,
    });
  }

  const pedido = url.searchParams.get("idioma") ?? "";
  const pdf = pdfParaIdioma(patron, esIdioma(pedido) ? pedido : IDIOMA_BASE);
  if (!pdf) return new Response("Este patrón todavía no tiene PDF", { status: 404 });

  const objeto = await (await getArchivos()).get(pdf.claveR2);
  if (!objeto) return new Response("No encontrado", { status: 404 });

  const titulo = patron.textos[pdf.idioma as "es"]?.titulo ?? patron.textos.es?.titulo ?? patron.slug;
  const nombre = `${crearSlug(titulo)}.pdf`;
  const descargar = url.searchParams.get("descargar") === "1";
  await registrarUso(acceso, descargar ? "descargado" : "visto");

  return new Response(objeto.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(objeto.size),
      "Content-Disposition": `${descargar ? "attachment" : "inline"}; filename="${nombre}"`,
      // Es contenido personal: que ningún caché intermedio lo guarde.
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

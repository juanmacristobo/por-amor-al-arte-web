import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { IDIOMAS, elegirIdioma } from "@/lib/idiomas";

// El proxy corre antes de cada página. Hace dos cosas:
// 1. Clerk lee la sesión de la clienta (sin bloquear nada: los permisos se
//    verifican en cada página y acción del servidor, ver AGENTS.md).
// 2. Si la URL no tiene idioma (por ejemplo "/patrones"), redirige a
//    "/es/patrones", "/en/patrones" o "/it/patrones" según el navegador.
export default clerkMiddleware((_auth, request) => {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api")) return;

  const tieneIdioma = IDIOMAS.some(
    (idioma) => pathname === `/${idioma}` || pathname.startsWith(`/${idioma}/`),
  );
  if (tieneIdioma) return;

  const idioma = elegirIdioma(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${idioma}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
});

export const config = {
  matcher: [
    // Todo menos archivos internos de Next y archivos estáticos (imágenes, fuentes, etc.).
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|avif|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|pdf)).*)",
    // Las rutas de la API siempre pasan por Clerk.
    "/(api|trpc)(.*)",
  ],
};

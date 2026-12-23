import type { Idioma } from "./idiomas";

// Textos de las pantallas de error. No están en los diccionarios porque esas pantallas corren en
// el navegador (y pueden aparecer cuando falló todo lo demás): así no se descarga un diccionario entero.
export const TEXTOS_ERROR: Record<Idioma, { titulo: string; texto: string; reintentar: string; inicio: string }> = {
  es: {
    titulo: "No se pudo cargar la página",
    texto: "Hubo una falla en el sitio. Probá de nuevo en un momento.",
    reintentar: "Probar de nuevo",
    inicio: "Ir al inicio",
  },
  en: {
    titulo: "The page couldn't load",
    texto: "Something failed on the site. Try again in a moment.",
    reintentar: "Try again",
    inicio: "Go to the home page",
  },
  it: {
    titulo: "Non è stato possibile caricare la pagina",
    texto: "C'è stato un problema sul sito. Riprova tra un momento.",
    reintentar: "Riprova",
    inicio: "Vai alla pagina iniziale",
  },
};

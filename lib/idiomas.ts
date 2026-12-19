// Idiomas del sitio. El español es el idioma base: si falta una traducción, se muestra en español.
// Este archivo no importa nada del servidor, así que lo pueden usar el proxy y los componentes.

export const IDIOMAS = ["es", "en", "it"] as const;
export type Idioma = (typeof IDIOMAS)[number];
export const IDIOMA_BASE: Idioma = "es";

export function esIdioma(valor: string): valor is Idioma {
  return (IDIOMAS as readonly string[]).includes(valor);
}

/**
 * Elige el idioma a partir del encabezado Accept-Language del navegador.
 * Ejemplo: "it-IT,it;q=0.9,en;q=0.8" -> "it".
 */
export function elegirIdioma(acceptLanguage: string | null): Idioma {
  if (!acceptLanguage) return IDIOMA_BASE;

  const preferidos = acceptLanguage
    .split(",")
    .map((parte) => {
      const [etiqueta, ...params] = parte.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return {
        idioma: etiqueta.toLowerCase().split("-")[0],
        peso: q ? Number(q.trim().slice(2)) || 0 : 1,
      };
    })
    .sort((a, b) => b.peso - a.peso);

  return preferidos.find((p) => esIdioma(p.idioma))?.idioma as Idioma ?? IDIOMA_BASE;
}

import type { Idioma } from "./idiomas";

const LOCALES: Record<Idioma, string> = { es: "es-AR", en: "en-US", it: "it-IT" };

// "ARS 9.500" / "USD 10". Se muestra el código de moneda (y no "$") porque
// el sitio tiene visitantes de varios países y "$" es ambiguo.
export function formatearPrecio(monto: number, moneda: "ARS" | "USD", idioma: Idioma): string {
  return new Intl.NumberFormat(LOCALES[idioma], {
    style: "currency",
    currency: moneda,
    currencyDisplay: "code",
    maximumFractionDigits: 0,
  }).format(monto);
}

// Reemplaza {clave} en un texto del diccionario: "{n} clases" -> "8 clases".
export function completar(texto: string, valores: Record<string, string | number>): string {
  return texto.replace(/\{(\w+)\}/g, (_, clave: string) => String(valores[clave] ?? ""));
}

import type { Idioma } from "./idiomas";

const LOCALES: Record<Idioma, string> = { es: "es-AR", en: "en-US", pt: "pt-BR" };

// "ARS 9.500" / "USD 10". Se muestra el código de moneda (y no "$") porque
// el sitio tiene visitantes de varios países y "$" es ambiguo.
export function formatearPrecio(monto: number, moneda: "ARS" | "USD", idioma: Idioma): string {
  return new Intl.NumberFormat(LOCALES[idioma], {
    style: "currency",
    currency: moneda,
    currencyDisplay: "code",
    // Sin decimales, salvo que el precio tenga centavos: 9,50 no se puede mostrar como 10.
    minimumFractionDigits: monto % 1 ? 2 : 0,
    maximumFractionDigits: monto % 1 ? 2 : 0,
  }).format(monto);
}

/** Un control básico: que tenga forma de email. */
export function emailValido(email: string): boolean {
  return email.length <= 254 && /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(email);
}

// Reemplaza {clave} en un texto del diccionario: "{n} clases" -> "8 clases".
export function completar(texto: string, valores: Record<string, string | number>): string {
  return texto.replace(/\{(\w+)\}/g, (_, clave: string) => String(valores[clave] ?? ""));
}

// PayPal se usa como un alias: la clienta manda la plata a mano y la admin la confirma
// desde Pagos. El sitio no se conecta con PayPal; solo muestra a dónde enviar.

/**
 * Acepta el email de la cuenta o el link paypal.me, en cualquiera de sus formas.
 * Devuelve el valor ordenado, "" si está vacío o null si no es ninguna de las dos cosas.
 */
export function normalizarPaypal(texto: string): string | null {
  const t = texto.trim();
  if (!t) return "";
  const usuario = t.match(/^(?:https?:\/\/)?(?:www\.)?(?:paypal\.me|paypal\.com\/paypalme)\/([a-z0-9]{1,20})\/?$/i)?.[1];
  if (usuario) return `https://paypal.me/${usuario}`;
  return t.length <= 120 && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(t) ? t.toLowerCase() : null;
}

/** Con un link paypal.me, la dirección que abre PayPal con el monto ya puesto. Con un email, null. */
export function enlacePaypal(cuenta: string, centavos: number): string | null {
  if (!cuenta.startsWith("https://paypal.me/")) return null;
  return `${cuenta}/${centavos % 100 ? (centavos / 100).toFixed(2) : centavos / 100}USD`;
}

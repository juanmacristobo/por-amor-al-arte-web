// PayPal se usa como un alias: la clienta manda la plata a mano y la admin la confirma
// desde Pagos. El sitio no se conecta con PayPal; solo arma el link con el monto puesto.

/**
 * Acepta el link paypal.me en cualquiera de sus formas (con o sin https, con monto al final).
 * Devuelve el link ordenado, "" si está vacío o null si no es un link paypal.me.
 */
export function normalizarPaypal(texto: string): string | null {
  const t = texto.trim();
  if (!t) return "";
  const usuario = t.match(
    /^(?:https?:\/\/)?(?:www\.)?(?:paypal\.me|paypal\.com\/paypalme)\/([a-z0-9]{1,20})(?:\/[a-z0-9.]*)?(?:\?.*)?$/i,
  )?.[1];
  return usuario ? `https://paypal.me/${usuario}` : null;
}

/** El link de pago de una compra: abre PayPal con el monto en dólares ya puesto. */
export function enlacePaypal(cuenta: string, centavos: number): string | null {
  if (!cuenta.startsWith("https://paypal.me/")) return null;
  return `${cuenta}/${centavos % 100 ? (centavos / 100).toFixed(2) : centavos / 100}USD`;
}

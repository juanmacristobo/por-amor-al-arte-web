// Datos fijos del emprendimiento. Más adelante, los que cambian (WhatsApp, alias, etc.)
// pasan a la tabla de ajustes y se editan desde el panel.

export const INSTAGRAM_USUARIO = "poramoralartebb";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_USUARIO}/`;
export const FACEBOOK_URL = "https://www.facebook.com/poramoralartebb";

// Pendiente: número de WhatsApp de María Silvina en formato internacional sin "+" ni espacios
// (por ejemplo "5492910000000"). Mientras esté vacío, el link abre WhatsApp para elegir el contacto.
export const WHATSAPP_NUMERO = "";

export function enlaceWhatsApp(mensaje: string): string {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
}

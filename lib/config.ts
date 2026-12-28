// Datos fijos del emprendimiento. Los que cambian se editan desde el panel
// (tabla `ajustes`, ver lib/ajustes.ts); acá quedan sus valores por defecto.

export const INSTAGRAM_USUARIO = "poramoralartebb";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_USUARIO}/`;
export const FACEBOOK_URL = "https://www.facebook.com/poramoralartebb";
export const TIKTOK_URL = "https://www.tiktok.com/@poramoralartebb";

// WhatsApp de María Silvina (+54 9 291 575-2738) en el formato de wa.me: sin "+" ni espacios.
export const WHATSAPP_NUMERO = "5492915752738";

// WhatsApp de Oveja Reina (+54 9 291 507-1892): ahí se consulta por las clases que se dan en ese lugar.
export const WHATSAPP_OVEJA_REINA = "5492915071892";

export function enlaceWhatsApp(numero: string, mensaje: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

/** Deja solo los dígitos: "+54 9 291 575-2738" -> "5492915752738". */
export function normalizarWhatsApp(texto: string): string {
  return texto.replace(/\D/g, "");
}

// Dirección del sitio para los links de los emails. Es la gratis de Cloudflare Pages
// (ver puente/). Cuando el dominio esté conectado pasa a ser https://poramoralartebb.com.
export const SITIO_URL =
  process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://poramoralarte.pages.dev";

// Remitente de los emails. Resend solo lo acepta con el dominio verificado.
export const EMAIL_REMITENTE = "Por Amor al Arte <silvi@poramoralartebb.com>";

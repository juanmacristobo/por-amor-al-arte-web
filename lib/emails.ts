import "server-only";
import { diccionarioDe } from "@/app/[lang]/diccionarios";
import { EMAIL_REMITENTE, SITIO_URL } from "./config";
import { leerCompra, urlProducto } from "./compras";
import { completar } from "./formato";
import type { Idioma } from "./idiomas";
import { resend, type Respuesta } from "./resend";

// ---------- Plantilla ----------
// Los programas de email no entienden CSS moderno: por eso los estilos van
// dentro de cada etiqueta y con medidas fijas.

/** Convierte texto común en HTML seguro. Las llaves se escapan para que Resend no las tome como variables. */
const escapar = (t: string) =>
  t.replace(/[&<>"'{}]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Texto de varias líneas a párrafos, con los links clickeables. */
function aParrafos(textoPlano: string): string {
  return textoPlano
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .filter((p) => p.trim())
    .map((p) => {
      const html = p
        .trim()
        .split(/(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)])/g)
        .map((parte, i) =>
          i % 2 ? `<a href="${escapar(parte)}" style="color:#3f4125">${escapar(parte)}</a>` : escapar(parte).replace(/\n/g, "<br>"),
        )
        .join("");
      return `<p style="margin:0 0 16px">${html}</p>`;
    })
    .join("");
}

type Plantilla = {
  idioma: Idioma;
  titulo: string;
  /** HTML ya escapado. */
  cuerpo: string;
  boton?: { texto: string; url: string };
  /** HTML ya escapado, en letra chica. */
  pie: string;
};

function plantilla({ idioma, titulo, cuerpo, boton, pie }: Plantilla): string {
  return `<!doctype html>
<html lang="${idioma}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapar(titulo)}</title></head>
<body style="margin:0;padding:0;background:#f1e7de">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1e7de"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffaf5;border:2px solid #c98f84;border-radius:8px">
<tr><td style="padding:28px 28px 8px;font-family:Georgia,'Times New Roman',serif;color:#3f4125;font-size:18px;line-height:1.5">
<img src="${SITIO_URL}/marca/logo.jpg" width="72" height="72" alt="Por Amor al Arte" style="display:block;border-radius:36px;margin:0 0 20px">
<h1 style="margin:0 0 16px;font-size:26px;line-height:1.25;font-weight:normal">${escapar(titulo)}</h1>
${cuerpo}
${
  boton
    ? `<p style="margin:24px 0"><a href="${escapar(boton.url)}" style="display:inline-block;background:#5f5e3a;color:#fffaf5;text-decoration:none;padding:13px 26px;border-radius:26px">${escapar(boton.texto)}</a></p>`
    : ""
}
</td></tr>
<tr><td style="padding:16px 28px 24px;border-top:2px dotted #c98f84;font-family:Georgia,'Times New Roman',serif;color:#5a5936;font-size:15px;line-height:1.5">${pie}</td></tr>
</table></td></tr></table></body></html>`;
}

// ---------- Envío ----------

type Envio = { para: string; asunto: string; html: string; /** Evita mandar dos veces el mismo email en 24 h. */ clave?: string };

function enviarEmail({ para, asunto, html, clave }: Envio): Promise<Respuesta> {
  return resend(
    "POST",
    "/emails",
    { from: EMAIL_REMITENTE, to: [para], subject: asunto, html },
    clave ? { "Idempotency-Key": clave } : {},
  );
}

/** "Tu pago está confirmado". Nunca tira error: la compra ya quedó aprobada aunque el email falle. */
export async function avisarCompraAprobada(compraId: number, idioma: Idioma): Promise<boolean> {
  try {
    const compra = await leerCompra(compraId, idioma);
    if (!compra?.email || compra.estado !== "aprobada") return false;
    const t = (await diccionarioDe(idioma)).emails;
    const { ok } = await enviarEmail({
      para: compra.email,
      asunto: completar(t.compraAsunto, { titulo: compra.titulo }),
      html: plantilla({
        idioma,
        titulo: t.compraTitulo,
        cuerpo: aParrafos(completar(compra.tipo === "curso" ? t.compraCurso : t.compraPatron, { titulo: compra.titulo })),
        boton: {
          texto: compra.tipo === "curso" ? t.botonCurso : t.botonPatron,
          url: SITIO_URL + urlProducto(compra.tipo, compra.slug, idioma),
        },
        pie: escapar(completar(t.compraPie, { email: compra.email, n: compra.id })),
      }),
      clave: `compra-aprobada/${compra.id}`,
    });
    return ok;
  } catch (e) {
    console.error("No se pudo avisar la compra", compraId, e);
    return false;
  }
}

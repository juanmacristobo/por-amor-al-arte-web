// Marca de agua con el email de quien compró o descargó el patrón.
// Corre en el navegador (el plan gratis de Cloudflare no da tiempo de hacerlo en el servidor),
// así que es un disuasivo: deja claro de quién es cada copia.

const CHOCOLATE = { r: 86, g: 25, b: 25 };
const ROSA = { r: 241, g: 154, b: 160 };

/** Dibuja la marca sobre una página ya dibujada del visor. */
export function marcarLienzo(lienzo: HTMLCanvasElement, texto: string) {
  const ctx = lienzo.getContext("2d");
  if (!ctx) return;
  const { width, height } = lienzo;
  ctx.save();

  // Diagonal suave en el centro.
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-Math.atan2(height, width));
  ctx.font = `${Math.round(width * 0.04)}px Helvetica, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = `rgba(${ROSA.r}, ${ROSA.g}, ${ROSA.b}, 0.38)`;
  ctx.fillText(texto, 0, 0, width * 0.95);
  ctx.restore();

  // Línea al pie de la página.
  ctx.save();
  ctx.font = `${Math.max(9, Math.round(width * 0.016))}px Helvetica, Arial, sans-serif`;
  ctx.textBaseline = "bottom";
  ctx.fillStyle = `rgba(${CHOCOLATE.r}, ${CHOCOLATE.g}, ${CHOCOLATE.b}, 0.7)`;
  ctx.fillText(texto, width * 0.04, height - height * 0.012, width * 0.92);
  ctx.restore();
}

// La fuente estándar de los PDF solo tiene letras latinas: lo demás se reemplaza por "?".
function soloLatino(texto: string) {
  return texto.replace(/[^\x20-\x7E -ÿ]/g, "?");
}

/** Le agrega la marca a cada página del PDF y devuelve el archivo nuevo. */
export async function marcarPdf(original: ArrayBuffer, texto: string): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb, degrees } = await import("pdf-lib");
  const doc = await PDFDocument.load(original, { ignoreEncryption: true, updateMetadata: false });
  const fuente = await doc.embedFont(StandardFonts.Helvetica);
  const linea = soloLatino(texto);

  for (const pagina of doc.getPages()) {
    const { width, height } = pagina.getSize();

    const grande = width * 0.04;
    const angulo = Math.atan2(height, width);
    const ancho = fuente.widthOfTextAtSize(linea, grande);
    // Centra el texto girado: se arranca medio ancho "hacia atrás" sobre la diagonal.
    pagina.drawText(linea, {
      x: width / 2 - (Math.cos(angulo) * ancho) / 2,
      y: height / 2 - (Math.sin(angulo) * ancho) / 2,
      size: grande,
      font: fuente,
      rotate: degrees((angulo * 180) / Math.PI),
      color: rgb(ROSA.r / 255, ROSA.g / 255, ROSA.b / 255),
      opacity: 0.38,
    });

    pagina.drawText(linea, {
      x: width * 0.04,
      y: height * 0.012 + 2,
      size: Math.max(7, width * 0.016),
      font: fuente,
      color: rgb(CHOCOLATE.r / 255, CHOCOLATE.g / 255, CHOCOLATE.b / 255),
      opacity: 0.7,
    });
  }
  return doc.save();
}

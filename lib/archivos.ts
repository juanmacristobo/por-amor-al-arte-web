import "server-only";
import { connection } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Archivos en Cloudflare R2 (binding "ARCHIVOS"): PDFs de patrones y portadas.
// El espacio nunca es público: todo se sirve a través del sitio.

const GB = 1024 ** 3;
export const ESPACIO_GRATIS = 10 * GB; // lo que incluye el plan gratis de R2
export const UMBRAL_AVISO = 8 * GB; // desde acá el panel avisa en rosa
export const UMBRAL_FRENO = 9.5 * GB; // desde acá no se pueden subir más archivos

export async function getArchivos(): Promise<R2Bucket> {
  await connection();
  const { env } = await getCloudflareContext({ async: true });
  return env.ARCHIVOS;
}

/** Suma lo que ocupan todos los archivos guardados (recorre la lista de R2). */
export async function espacioUsado(): Promise<number> {
  const archivos = await getArchivos();
  let total = 0;
  let cursor: string | undefined;
  do {
    const pagina = await archivos.list({ cursor, limit: 1000 });
    for (const objeto of pagina.objects) total += objeto.size;
    cursor = pagina.truncated ? pagina.cursor : undefined;
  } while (cursor);
  return total;
}

export function formatearBytes(bytes: number): string {
  if (bytes >= GB) return `${(bytes / GB).toLocaleString("es-AR", { maximumFractionDigits: 2 })} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toLocaleString("es-AR", { maximumFractionDigits: 1 })} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

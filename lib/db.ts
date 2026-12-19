import "server-only";
import { io } from "next/cache";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Devuelve la base D1 (binding "DB" en wrangler.jsonc).
// En `next dev` y en `npm run preview` es una base local guardada en .wrangler/;
// en el Worker publicado es la base real de Cloudflare.
export async function getDB(): Promise<D1Database> {
  // `io()` le avisa a Next que lo que sigue se lee en cada visita y no se puede
  // dejar congelado en la versión prerenderizada de la página.
  await io();
  const { env } = await getCloudflareContext({ async: true });
  return env.DB;
}

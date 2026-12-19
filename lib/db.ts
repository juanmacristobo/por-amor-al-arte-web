import "server-only";
import { connection } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import * as esquema from "@/db/esquema";

// Devuelve la base D1 (binding "DB" en wrangler.jsonc) envuelta en Drizzle.
// En `next dev` y en `npm run preview` es una base local guardada en .wrangler/;
// en el Worker publicado es la base real de Cloudflare.
export async function getDB() {
  // `connection()` le avisa a Next que lo que sigue depende de cada visita:
  // la página no se arma por adelantado en el build (si no, leería la base
  // una sola vez y mostraría siempre el mismo dato).
  await connection();
  const { env } = await getCloudflareContext({ async: true });
  return drizzle(env.DB, { schema: esquema });
}

export type BaseDeDatos = Awaited<ReturnType<typeof getDB>>;

// Entrada del Worker en Cloudflare. El sitio lo atiende lo que genera OpenNext;
// acá solo se le suma la tarea programada (cron), que OpenNext no trae.
// La frecuencia está en wrangler.jsonc, en "triggers".
import { drizzle } from "drizzle-orm/d1";
import * as esquema from "./db/esquema";
import { tareaInstagram } from "./lib/instagram";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore: este archivo lo genera `opennextjs-cloudflare build` y antes no existe.
import { default as sitio } from "./.open-next/worker.js";

const worker = {
  fetch: sitio.fetch,
  async scheduled(_evento, env) {
    await tareaInstagram({ db: drizzle(env.DB, { schema: esquema }), archivos: env.ARCHIVOS });
  },
} satisfies ExportedHandler<CloudflareEnv>;

export default worker;

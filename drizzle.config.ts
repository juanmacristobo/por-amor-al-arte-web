import { defineConfig } from "drizzle-kit";

// drizzle-kit solo genera los archivos .sql; los aplica Wrangler
// (`npm run db:migrar:local` / `db:migrar:remoto`), que lleva la cuenta
// de cuáles ya corrieron en cada base.
export default defineConfig({
  dialect: "sqlite",
  schema: "./db/esquema.ts",
  out: "./migraciones",
});

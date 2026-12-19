import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // `cacheComponents` (y `partialPrefetching`, que depende de él) quedan apagados:
  // OpenNext todavía no los soporta en Cloudflare y las páginas se colgaban en el Worker.
  // Seguimiento: https://github.com/opennextjs/opennextjs-cloudflare/pull/1318
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// Hace que `next dev` tenga acceso a los recursos de Cloudflare (D1, R2, variables)
// simulados en local, igual que en el Worker real.
initOpenNextCloudflareForDev();

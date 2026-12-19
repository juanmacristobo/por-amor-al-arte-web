import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // `cacheComponents` (y `partialPrefetching`, que depende de él) quedan apagados:
  // OpenNext todavía no los soporta en Cloudflare y las páginas se colgaban en el Worker.
  // Seguimiento: https://github.com/opennextjs/opennextjs-cloudflare/pull/1318
  // Sin optimizador de imágenes: en Cloudflare necesitaría el servicio Images (aparte).
  // Por ahora las fotos se suben ya achicadas; se revisa cuando la administradora suba las suyas.
  images: { unoptimized: true },
  experimental: {
    // proxy.ts copia en memoria el cuerpo de cada pedido; por defecto corta en 10 MB.
    // Se sube a 100 MB (el máximo que acepta Cloudflare en el plan gratis) para los PDFs.
    proxyClientMaxBodySize: "100mb",
  },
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

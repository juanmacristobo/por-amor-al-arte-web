"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentLoadingTask } from "pdfjs-dist/legacy/build/pdf.mjs";
import { marcarLienzo } from "@/lib/marcaAgua";

type Textos = { cargando: string; error: string; pagina: string };

// Visor de PDF con pdf.js: dibuja cada página en un <canvas>.
// Safari en iPhone muestra mal los PDF dentro de una página, por eso no se usa <iframe>.
// Las páginas se dibujan recién cuando están por verse y se borran cuando quedan
// lejos: un patrón largo en el iPhone podría quedarse sin memoria si se dibujan todas.
export function VisorPdf({ url, marca, textos }: { url: string; marca: string; textos: Textos }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");

  useEffect(() => {
    let cancelado = false;
    let tarea: PDFDocumentLoadingTask | null = null;
    let observador: IntersectionObserver | null = null;
    const caja = contenedor.current!;

    (async () => {
      try {
        // Versión "legacy": funciona también en iPhones con iOS viejo.
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();

        tarea = pdfjs.getDocument({ url, withCredentials: true });
        const documento = await tarea.promise;
        if (cancelado) return;

        // Un lugar reservado por página, con su proporción, para que la página no salte al cargar.
        const lugares: HTMLDivElement[] = [];
        for (let n = 1; n <= documento.numPages; n++) {
          const pagina = await documento.getPage(n);
          const { width, height } = pagina.getViewport({ scale: 1 });
          const lugar = document.createElement("div");
          lugar.className = "relative w-full overflow-hidden rounded-md bg-white shadow-[0_0_0_1px_var(--color-crema)]";
          lugar.style.aspectRatio = `${width} / ${height}`;
          lugar.dataset.pagina = String(n);
          lugar.setAttribute("role", "img");
          lugar.setAttribute("aria-label", textos.pagina.replace("{n}", String(n)).replace("{total}", String(documento.numPages)));
          caja.appendChild(lugar);
          lugares.push(lugar);
        }
        if (cancelado) return;
        setEstado("listo");

        const dibujando = new Set<number>();
        async function dibujar(lugar: HTMLDivElement) {
          const n = Number(lugar.dataset.pagina);
          if (dibujando.has(n) || lugar.querySelector("canvas")) return;
          dibujando.add(n);
          try {
            const pagina = await documento.getPage(n);
            const base = pagina.getViewport({ scale: 1 });
            const densidad = Math.min(window.devicePixelRatio || 1, 2);
            const vista = pagina.getViewport({ scale: (lugar.clientWidth / base.width) * densidad });
            const lienzo = document.createElement("canvas");
            lienzo.width = Math.floor(vista.width);
            lienzo.height = Math.floor(vista.height);
            lienzo.className = "absolute inset-0 h-full w-full";
            await pagina.render({ canvas: lienzo, viewport: vista }).promise;
            marcarLienzo(lienzo, marca);
            if (!cancelado) lugar.appendChild(lienzo);
          } finally {
            dibujando.delete(n);
          }
        }

        observador = new IntersectionObserver(
          (entradas) => {
            for (const entrada of entradas) {
              const lugar = entrada.target as HTMLDivElement;
              if (entrada.isIntersecting) void dibujar(lugar);
              else {
                // Lejos de la vista: se libera la memoria del dibujo.
                const lienzo = lugar.querySelector("canvas");
                if (lienzo) {
                  lienzo.width = 0;
                  lienzo.height = 0;
                  lienzo.remove();
                }
              }
            }
          },
          { rootMargin: "150% 0px" },
        );
        lugares.forEach((l) => observador!.observe(l));
      } catch {
        if (!cancelado) setEstado("error");
      }
    })();

    return () => {
      cancelado = true;
      observador?.disconnect();
      void tarea?.destroy();
      caja.replaceChildren();
    };
  }, [url, marca, textos.pagina]);

  return (
    <div>
      {estado === "cargando" && <p className="py-6 text-chocolate-suave">{textos.cargando}</p>}
      {estado === "error" && (
        <p role="alert" className="rounded-lg bg-rubor px-4 py-3 font-medium">
          {textos.error}
        </p>
      )}
      <div ref={contenedor} className="flex flex-col gap-4" />
    </div>
  );
}

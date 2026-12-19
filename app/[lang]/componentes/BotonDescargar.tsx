"use client";

import { useState } from "react";
import { marcarPdf } from "@/lib/marcaAgua";

type Props = {
  url: string;
  nombreArchivo: string;
  marca: string;
  textos: { descargar: string; preparando: string; error: string };
};

// Baja el PDF, le pone la marca de agua en el navegador y lo guarda.
export function BotonDescargar({ url, nombreArchivo, marca, textos }: Props) {
  const [estado, setEstado] = useState<"listo" | "preparando" | "error">("listo");

  async function descargar() {
    setEstado("preparando");
    try {
      const respuesta = await fetch(url);
      if (!respuesta.ok) throw new Error(String(respuesta.status));
      const marcado = await marcarPdf(await respuesta.arrayBuffer(), marca);
      const enlace = document.createElement("a");
      enlace.href = URL.createObjectURL(new Blob([marcado as BlobPart], { type: "application/pdf" }));
      enlace.download = nombreArchivo;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      // Se libera un rato después: Safari en iPhone necesita la URL mientras abre el archivo.
      setTimeout(() => URL.revokeObjectURL(enlace.href), 60_000);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={descargar}
        disabled={estado === "preparando"}
        className="inline-flex min-h-12 items-center rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave disabled:opacity-60"
      >
        {estado === "preparando" ? textos.preparando : textos.descargar}
      </button>
      {estado === "error" && (
        <p role="alert" className="mt-2 font-medium text-red-800">
          {textos.error}
        </p>
      )}
    </div>
  );
}

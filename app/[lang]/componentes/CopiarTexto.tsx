"use client";

import { useState } from "react";

// Botón para copiar el alias o el CBU con un toque, sin tener que seleccionarlo a mano.
export function CopiarTexto({ texto, etiqueta, copiado }: { texto: string; etiqueta: string; copiado: string }) {
  const [listo, setListo] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto);
          setListo(true);
          setTimeout(() => setListo(false), 2000);
        } catch {
          // Si el navegador no deja copiar, el texto igual está a la vista para seleccionarlo.
        }
      }}
      className="min-h-11 shrink-0 rounded-full border-2 border-oliva-hondo px-4 font-medium! hover:bg-oliva-hondo hover:text-hilo"
    >
      <span aria-live="polite">{listo ? copiado : etiqueta}</span>
    </button>
  );
}

"use client";

import { useEffect, useRef } from "react";

type Props = { boton: React.ReactNode; etiqueta: string; claseBoton: string; className?: string; children: React.ReactNode };

// Lista que se abre desde el encabezado. Es un <details>: abre aunque el JavaScript no haya
// cargado. El JavaScript solo la cierra al elegir algo, al tocar afuera o con Escape.
export function MenuDesplegable({ boton, etiqueta, claseBoton, className = "", children }: Props) {
  const caja = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const cerrar = () => caja.current?.removeAttribute("open");
    const alTocar = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) cerrar();
    };
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !caja.current?.open) return;
      cerrar();
      caja.current.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", alTocar);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("pointerdown", alTocar);
      document.removeEventListener("keydown", alTeclear);
    };
  }, []);

  return (
    <details ref={caja} className={`group relative ${className}`}>
      <summary aria-label={etiqueta} className={claseBoton}>
        {boton}
      </summary>
      <div
        onClick={(e) => {
          if ((e.target as Element).closest("a, button")) caja.current?.removeAttribute("open");
        }}
        className="absolute right-0 z-10 mt-2 rounded-md border border-oliva bg-hilo p-2"
      >
        {children}
      </div>
    </details>
  );
}

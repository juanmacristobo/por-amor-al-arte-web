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
        // Si no entra en la pantalla (un celular chico o acostado), se desplaza por dentro.
        className="absolute right-0 z-10 mt-2 max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain border-x border-t-4 border-b border-arena border-t-oliva-hondo bg-hilo p-2"
      >
        {children}
      </div>
    </details>
  );
}

/** La flechita de los botones que abren una lista. Se da vuelta cuando está abierta. */
export function Flecha() {
  return (
    <svg viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-3 group-open:rotate-180">
      <path d="m1.500 1.800 4.500 4.500 4.500-4.500" />
    </svg>
  );
}

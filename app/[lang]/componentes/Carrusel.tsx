"use client";

import { useEffect, useRef, useState } from "react";
import { Flecha } from "./MenuDesplegable";

type Props = { anterior: string; siguiente: string; etiqueta: string; children: React.ReactNode };

// Fila de fotos que se desliza de costado. El desplazamiento es el del navegador: con el dedo o
// el teclado anda aunque el JavaScript no haya cargado. El JavaScript solo suma los botones.
export function Carrusel({ anterior, siguiente, etiqueta, children }: Props) {
  const lista = useRef<HTMLUListElement>(null);
  const [hayAntes, setHayAntes] = useState(false);
  const [hayDespues, setHayDespues] = useState(false);

  // Los 2 px de margen son por el redondeo: el final casi nunca da exacto.
  const medir = () => {
    const ul = lista.current;
    if (!ul) return;
    setHayAntes(ul.scrollLeft > 2);
    setHayDespues(ul.scrollLeft + ul.clientWidth < ul.scrollWidth - 2);
  };

  useEffect(() => {
    // Al empezar a observar ya avisa una vez, así que también hace la primera medición.
    const observador = new ResizeObserver(medir);
    observador.observe(lista.current!);
    return () => observador.disconnect();
  }, []);

  const mover = (sentido: 1 | -1) => {
    const ul = lista.current!;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Avanza fotos enteras: en el celular, un ancho completo se saltearía la anteúltima.
    const paso = ul.scrollWidth / ul.childElementCount;
    const fotos = Math.round(ul.clientWidth / paso);
    ul.scrollBy({ left: sentido * fotos * paso, behavior: quieto ? "auto" : "smooth" });
  };

  // "aria-disabled" y no "disabled": así el botón no pierde el foco al llegar a la punta.
  const boton = (texto: string, activo: boolean, sentido: 1 | -1, lado: string, giro: string) => (
    <button
      type="button"
      aria-label={texto}
      aria-disabled={!activo}
      onClick={() => activo && mover(sentido)}
      className={`absolute top-1/2 z-10 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-hilo bg-oliva-hondo text-hilo hover:bg-musgo aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-oliva-hondo ${lado}`}
    >
      <span className={`${giro} [&_svg]:w-4`}>
        <Flecha />
      </span>
    </button>
  );

  return (
    <div className="relative isolate mt-8 min-w-0">
      {(hayAntes || hayDespues) && (
        <>
          {boton(anterior, hayAntes, -1, "left-2", "rotate-90")}
          {boton(siguiente, hayDespues, 1, "right-2", "-rotate-90")}
        </>
      )}
      {/* El margen negativo con relleno deja lugar para el contorno de foco, que si no se corta. */}
      <ul
        ref={lista}
        role="list"
        aria-label={etiqueta}
        onScroll={medir}
        className="-m-1.5 flex snap-x snap-mandatory scroll-px-1.5 gap-1.5 overflow-x-auto overscroll-x-contain p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
    </div>
  );
}

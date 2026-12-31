"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Flecha } from "./MenuDesplegable";

type Foto = { url: string; foto: string; alt: string };
type Props = { anterior: string; siguiente: string; etiqueta: string; fotos: Foto[] };

// Cómo se ve una foto según a cuántos lugares está de la del frente (0, 1, 2 y 3).
const LUGAR = [0, 0.75, 1.25, 1.5]; // en anchos de foto, desde el centro
const TAMANO = [1, 0.8, 0.62, 0.5];
const NITIDEZ = [1, 0.6, 0.35, 0.2];

/** El valor intermedio: a 1,5 lugares, la mitad entre el 1 y el 2. */
function entre(valores: number[], lejos: number) {
  const i = Math.min(Math.floor(lejos), valores.length - 2);
  return valores[i] + (valores[i + 1] - valores[i]) * Math.min(lejos - i, 1);
}

function apariencia(distancia: number) {
  const lejos = Math.abs(distancia);
  // Embla las pone una al lado de la otra; esto las acerca al centro para que se superpongan.
  const corrimiento = Math.sign(distancia) * entre(LUGAR, lejos) - distancia;
  return {
    capa: Math.max(0, Math.round((3 - lejos) * 10)),
    caja: {
      transform: `translateX(${(corrimiento * 100).toFixed(2)}%) scale(${entre(TAMANO, lejos).toFixed(3)})`,
      opacity: Math.max(0, Math.min(1, 3 - lejos)).toFixed(3),
      visibility: lejos < 2.95 ? ("visible" as const) : ("hidden" as const),
    },
    nitidez: entre(NITIDEZ, lejos).toFixed(3),
  };
}

// Una foto al frente y dos a cada lado, cada vez más atrás. Va en círculo. Embla maneja el
// movimiento (flechas y dedo) y en cada cuadro se recalcula el tamaño y la nitidez de cada foto.
// Se anima aunque el sistema pida menos movimiento: es corto y solo ocurre cuando la persona lo pide.
export function Carrusel({ anterior, siguiente, etiqueta, fotos }: Props) {
  // Para dar la vuelta sin huecos hacen falta 7: si hay menos, se repiten.
  let vueltas = 1;
  while (fotos.length > 1 && fotos.length * vueltas < 7) vueltas++;
  const lista = Array.from({ length: vueltas }, () => fotos).flat();
  const total = lista.length;

  const [ventana, embla] = useEmblaCarousel({ loop: true, align: "center", containScroll: false, duration: 40, watchDrag: total > 1 });
  const [activa, setActiva] = useState(0);
  const fila = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!embla) return;
    const dibujar = () => {
      const avance = embla.scrollProgress();
      embla.scrollSnapList().forEach((lugar, i) => {
        const vuelta = lugar - avance;
        const { capa, caja, nitidez } = apariencia((vuelta - Math.round(vuelta)) * total);
        const li = fila.current!.children[i] as HTMLElement;
        li.style.zIndex = String(capa);
        Object.assign((li.firstElementChild as HTMLElement).style, caja);
        li.style.setProperty("--nitidez", nitidez);
      });
    };
    const elegir = () => setActiva(embla.selectedScrollSnap());
    embla.on("scroll", dibujar).on("reInit", dibujar).on("select", elegir).on("reInit", elegir);
    dibujar();
    return () => {
      embla.off("scroll", dibujar).off("reInit", dibujar).off("select", elegir).off("reInit", elegir);
    };
  }, [embla, total]);

  const boton = (texto: string, mover: () => void, lado: string, giro: string) => (
    <button
      type="button"
      aria-label={texto}
      onClick={mover}
      className={`absolute top-1/2 z-10 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-hilo bg-oliva-hondo text-hilo hover:bg-musgo ${lado}`}
    >
      <span className={`${giro} [&_svg]:w-4`}>
        <Flecha />
      </span>
    </button>
  );

  return (
    <div role="group" aria-label={etiqueta} className="relative isolate mt-8">
      {total > 1 && (
        <>
          {boton(anterior, () => embla?.scrollPrev(), "left-0 sm:left-2", "rotate-90")}
          {boton(siguiente, () => embla?.scrollNext(), "right-0 sm:right-2", "-rotate-90")}
          <p aria-live="polite" className="solo-lector">
            {(activa % fotos.length) + 1} / {fotos.length}
          </p>
        </>
      )}
      {/* Mide cinco fotos de ancho, aunque no entren: la sección recorta lo que sobra. */}
      <div ref={ventana} className="relative left-1/2 isolate w-[310%] max-w-[110rem] -translate-x-1/2">
        {/* Los `transform` de acá y de cada <li> son para antes de que cargue el JavaScript; después los maneja Embla. */}
        <ul ref={fila} role="list" className="flex touch-pan-y" style={{ transform: "translate3d(40%, 0px, 0px)" }}>
          {lista.map((f, i) => {
            const distancia = i < total / 2 ? i : i - total;
            const { capa, caja, nitidez } = apariencia(distancia);
            const alFrente = i === activa;
            return (
              <li
                key={i}
                aria-hidden={!alFrente}
                className="relative w-1/5 shrink-0"
                style={
                  {
                    zIndex: capa,
                    "--nitidez": nitidez,
                    transform: distancia < 0 && distancia > -3 ? `translate3d(${-total * 100}%, 0px, 0px)` : undefined,
                  } as React.CSSProperties
                }
              >
                <div className="bg-hilo" style={caja}>
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={alFrente ? undefined : -1}
                    draggable={false}
                    onClick={(e) => {
                      // Las de atrás primero pasan al frente; recién ahí se abre Instagram.
                      if (alFrente) return;
                      e.preventDefault();
                      embla?.scrollTo(i);
                    }}
                    className="block"
                  >
                    <Image
                      src={f.foto}
                      alt={f.alt}
                      width={360}
                      height={640}
                      sizes="(min-width: 640px) 22rem, 62vw"
                      draggable={false}
                      className="aspect-[4/5] w-full object-cover opacity-(--nitidez)"
                    />
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

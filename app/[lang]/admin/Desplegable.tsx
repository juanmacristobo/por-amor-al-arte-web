"use client";

import { useState } from "react";

type Props = {
  titulo: string;
  /** Resumen de lo que hay adentro, para no tener que abrirlo: "2 videos", "Sin foto". */
  resumen?: string;
  /** El resumen avisa que falta completar algo. */
  falta?: boolean;
  /** Si arranca abierto. Después manda lo que toque ella, aunque la página se actualice. */
  abierto?: boolean;
  /** seccion: tarjeta con título. accion: botón de "Nuevo…". sutil: link para lo que se usa poco. */
  variante?: "seccion" | "accion" | "sutil";
  id?: string;
  children: React.ReactNode;
};

const Flecha = ({ abierta }: { abierta: boolean }) => (
  <svg
    viewBox="0 0 20 20"
    aria-hidden="true"
    className={"size-5 shrink-0 fill-none stroke-current stroke-2 motion-safe:transition-transform " + (abierta ? "rotate-180" : "")}
  >
    <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Mas = ({ abierta }: { abierta: boolean }) => (
  <svg
    viewBox="0 0 20 20"
    aria-hidden="true"
    className={"size-5 shrink-0 fill-none stroke-current stroke-2 motion-safe:transition-transform " + (abierta ? "rotate-45" : "")}
  >
    <path d="M10 4v12M4 10h12" strokeLinecap="round" />
  </svg>
);

export function Desplegable({ titulo, resumen, falta = false, abierto = false, variante = "seccion", id, children }: Props) {
  const [abierta, setAbierta] = useState(abierto);
  const seccion = variante === "seccion";

  return (
    <details
      id={id}
      open={abierta}
      onToggle={(e) => setAbierta(e.currentTarget.open)}
      // Si al guardar hay un campo mal completado acá adentro, se abre para que el navegador pueda mostrarlo.
      onInvalidCapture={(e) => {
        e.currentTarget.open = true;
      }}
      className={seccion ? "scroll-mt-24 rounded-lg border-2 border-lino bg-white" : ""}
    >
      {seccion ? (
        <summary className="flex min-h-16 cursor-pointer items-center gap-3 rounded-lg px-4 py-3 hover:bg-rubor sm:px-5">
          <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 className="text-xl font-semibold">{titulo}</h2>
            {resumen && (
              <span
                className={
                  "min-w-0 text-base break-words " +
                  (falta ? "rounded-full bg-amber-300 px-3 py-0.5 font-semibold" : "text-musgo-suave")
                }
              >
                {resumen}
              </span>
            )}
          </span>
          <Flecha abierta={abierta} />
        </summary>
      ) : variante === "accion" ? (
        <summary className="flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-oliva-hondo px-5 font-semibold text-hilo hover:bg-musgo">
          <Mas abierta={abierta} />
          {titulo}
        </summary>
      ) : (
        <summary className="flex min-h-11 w-fit cursor-pointer items-center gap-1.5 font-medium text-musgo-suave hover:text-musgo">
          {titulo}
          <Flecha abierta={abierta} />
        </summary>
      )}
      <div className={seccion ? "px-4 pt-2 pb-4 sm:px-5" : variante === "accion" ? "mt-3 rounded-lg bg-rubor px-4 py-5 sm:px-5" : "pt-2"}>
        {children}
      </div>
    </details>
  );
}

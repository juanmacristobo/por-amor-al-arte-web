import Link from "next/link";
import type { CursoEnLista } from "@/lib/cursos";
import { completar, formatearPrecio } from "@/lib/formato";
import type { Idioma } from "@/lib/idiomas";
import type { Diccionario } from "../diccionarios";
import { Banderin } from "./TarjetaPatron";

/** "8 clases, 3 h 20 min en total" (o "1 clase, 25 min en total"). */
export function textoDuracion(dic: Diccionario, cantidad: number, minutos: number) {
  const clases = cantidad === 1 ? dic.cursos.unaClase : completar(dic.cursos.clases, { n: cantidad });
  if (minutos <= 0) return clases;
  const duracion =
    minutos < 60
      ? completar(dic.cursos.duracionMin, { m: minutos })
      : completar(dic.cursos.duracion, { h: Math.floor(minutos / 60), m: minutos % 60 });
  return `${clases}, ${duracion}`;
}

// Tarjeta horizontal: la foto a la izquierda y el detalle al lado, para diferenciarse de los patrones.
type Props = {
  curso: CursoEnLista;
  idioma: Idioma;
  dic: Diccionario;
  /** Para las que se ven sin bajar: la foto se pide primero, en vez de esperar a que haga falta. */
  prioridad?: boolean;
  /** Nivel del título: h3 adentro de una sección con título propio, h2 directo abajo del h1. */
  Titulo?: "h2" | "h3";
};

export function TarjetaCurso({ curso, idioma, dic, prioridad = false, Titulo = "h3" }: Props) {
  return (
    <Link
      href={`/${idioma}/cursos/${curso.slug}`}
      className="group grid grid-cols-[7.5rem_1fr] items-start gap-5 rounded-md sm:grid-cols-[11rem_1fr] sm:gap-6"
    >
      <div className="relative">
        {curso.portada ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={curso.portada}
            alt=""
            loading={prioridad ? "eager" : "lazy"}
            fetchPriority={prioridad ? "high" : undefined}
            className="aspect-[3/4] w-full object-cover group-hover:opacity-90"
          />
        ) : (
          <div className="aspect-[3/4] w-full bg-lino" />
        )}
        {curso.gratis && <Banderin texto={dic.patrones.gratis} />}
      </div>
      <div>
        <Titulo className="text-2xl leading-tight font-medium group-hover:underline group-hover:decoration-cuarzo group-hover:decoration-2 group-hover:underline-offset-4">
          {curso.titulo}
        </Titulo>
        {curso.resumen && <p className="mt-2 line-clamp-3 text-musgo-suave">{curso.resumen}</p>}
        {curso.cantidadClases > 0 && (
          <p className="mt-3 text-base">{textoDuracion(dic, curso.cantidadClases, curso.minutos)}</p>
        )}
        {!curso.gratis && curso.precioArsCentavos !== null && curso.precioUsdCentavos !== null && (
          <p className="mt-1 text-base">
            {formatearPrecio(curso.precioArsCentavos / 100, "ARS", idioma)}
            <span className="text-musgo-suave"> / {formatearPrecio(curso.precioUsdCentavos / 100, "USD", idioma)}</span>
          </p>
        )}
      </div>
    </Link>
  );
}

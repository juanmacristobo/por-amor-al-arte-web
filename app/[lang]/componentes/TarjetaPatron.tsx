import Link from "next/link";
import type { Idioma } from "@/lib/idiomas";
import { formatearPrecio } from "@/lib/formato";
import type { PatronEnLista } from "@/lib/patrones";
import type { Diccionario } from "../diccionarios";

// Banderín como los de la portada de Facebook: marca los patrones gratis.
export function Banderin({ texto }: { texto: string }) {
  return (
    <span className="absolute top-0 left-3 bg-rosa px-2.5 pt-1.5 pb-4 text-base font-medium [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]">
      {texto}
    </span>
  );
}

type PropsTarjeta = {
  patron: PatronEnLista;
  idioma: Idioma;
  dic: Diccionario;
  /** Para las que se ven sin bajar: la foto se pide primero, en vez de esperar a que haga falta. */
  prioridad?: boolean;
  /** Nivel del título: h3 adentro de una sección con título propio, h2 directo abajo del h1. */
  Titulo?: "h2" | "h3";
};

export function TarjetaPatron({ patron, idioma, dic, prioridad = false, Titulo = "h3" }: PropsTarjeta) {
  return (
    <Link href={`/${idioma}/patrones/${patron.slug}`} className="group block rounded-md">
      <div className="relative">
        {patron.portada ? (
          // Las portadas ya se guardan achicadas; no hace falta optimizarlas otra vez.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={patron.portada}
            alt=""
            loading={prioridad ? "eager" : "lazy"}
            fetchPriority={prioridad ? "high" : undefined}
            className="aspect-[4/5] w-full object-cover group-hover:opacity-90"
          />
        ) : (
          <div className="aspect-[4/5] w-full bg-arena" />
        )}
        {patron.gratis && <Banderin texto={dic.patrones.gratis} />}
      </div>
      <Titulo className="mt-3 text-xl leading-tight font-medium group-hover:underline group-hover:decoration-cuarzo group-hover:decoration-2 group-hover:underline-offset-4">
        {patron.titulo}
      </Titulo>
      {patron.dificultad && (
        <p className="mt-1 text-base text-musgo-suave">{dic.patrones.dificultad[patron.dificultad]}</p>
      )}
      {!patron.gratis && patron.precioArsCentavos !== null && patron.precioUsdCentavos !== null && (
        <p className="mt-1 text-base">
          {formatearPrecio(patron.precioArsCentavos / 100, "ARS", idioma)}
          <span className="text-musgo-suave"> / {formatearPrecio(patron.precioUsdCentavos / 100, "USD", idioma)}</span>
        </p>
      )}
    </Link>
  );
}

import Link from "next/link";
import type { Idioma } from "@/lib/idiomas";
import { formatearPrecio } from "@/lib/formato";
import type { PatronEnLista } from "@/lib/patrones";
import type { Diccionario } from "../diccionarios";

// Banderín menta como los de la portada: marca los patrones gratis.
export function Banderin({ texto }: { texto: string }) {
  return (
    <span className="absolute top-0 left-3 bg-menta px-2.5 pt-1.5 pb-4 text-base font-medium [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]">
      {texto}
    </span>
  );
}

export function TarjetaPatron({ patron, idioma, dic }: { patron: PatronEnLista; idioma: Idioma; dic: Diccionario }) {
  return (
    <Link href={`/${idioma}/patrones/${patron.slug}`} className="group block rounded-md">
      <div className="relative">
        {patron.portada ? (
          // Las portadas ya se guardan achicadas; no hace falta optimizarlas otra vez.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={patron.portada}
            alt=""
            loading="lazy"
            className="aspect-[4/5] w-full rounded-md object-cover group-hover:opacity-90"
          />
        ) : (
          <div className="aspect-[4/5] w-full rounded-md bg-crema" />
        )}
        {patron.gratis && <Banderin texto={dic.patrones.gratis} />}
      </div>
      <h3 className="mt-3 text-xl leading-tight font-medium group-hover:underline group-hover:decoration-rosa group-hover:decoration-2 group-hover:underline-offset-4">
        {patron.titulo}
      </h3>
      {patron.dificultad && (
        <p className="mt-1 text-base text-chocolate-suave">{dic.patrones.dificultad[patron.dificultad]}</p>
      )}
      {!patron.gratis && patron.precioArsCentavos !== null && patron.precioUsdCentavos !== null && (
        <p className="mt-1 text-base">
          {formatearPrecio(patron.precioArsCentavos / 100, "ARS", idioma)}
          <span className="text-chocolate-suave"> / {formatearPrecio(patron.precioUsdCentavos / 100, "USD", idioma)}</span>
        </p>
      )}
    </Link>
  );
}

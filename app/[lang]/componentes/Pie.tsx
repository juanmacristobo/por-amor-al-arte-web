import Image from "next/image";
import { FACEBOOK_URL, INSTAGRAM_URL } from "@/lib/config";
import type { Idioma } from "@/lib/idiomas";
import type { Diccionario } from "../diccionarios";
import { SelectorIdioma } from "./SelectorIdioma";

export function Pie({ idioma, dic }: { idioma: Idioma; dic: Diccionario }) {
  return (
    <footer className="mt-24 pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <div className="puntada" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-10 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:px-6">
        <div className="flex items-center gap-4">
          <Image src="/marca/logo.jpg" alt="" width={72} height={72} className="size-18 rounded-full ring-2 ring-rosa" />
          <p className="leading-snug">
            <span className="block text-xl italic">{dic.sitio.titulo}</span>
            <span className="text-chocolate-suave">{dic.pie.lugar}</span>
          </p>
        </div>

        <nav aria-label={dic.pie.redes} className="sm:justify-self-center">
          <ul className="flex gap-2">
            <li>
              <a href={INSTAGRAM_URL} className="inline-flex min-h-11 items-center rounded-full px-3 underline decoration-rosa decoration-2 underline-offset-4 hover:bg-rubor">
                Instagram
              </a>
            </li>
            <li>
              <a href={FACEBOOK_URL} className="inline-flex min-h-11 items-center rounded-full px-3 underline decoration-rosa decoration-2 underline-offset-4 hover:bg-rubor">
                Facebook
              </a>
            </li>
          </ul>
        </nav>

        <SelectorIdioma actual={idioma} etiqueta={dic.nav.idioma} />
      </div>
    </footer>
  );
}

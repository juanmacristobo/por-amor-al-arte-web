import Image from "next/image";
import Link from "next/link";
import { FACEBOOK_URL, INSTAGRAM_URL } from "@/lib/config";
import type { Idioma } from "@/lib/idiomas";
import type { Diccionario } from "../diccionarios";
import { SelectorIdioma } from "./SelectorIdioma";

export function Pie({ idioma, dic }: { idioma: Idioma; dic: Diccionario }) {
  return (
    <footer className="mt-16 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:mt-6 lg:pb-3">
      <div className="puntada" aria-hidden="true" />
      <nav
        aria-label={dic.legales.etiqueta}
        className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:pt-3"
      >
        <ul className="flex flex-col sm:-mx-2 sm:flex-row sm:flex-wrap sm:items-center">
          {[
            { href: `/${idioma}/terminos`, texto: dic.legales.terminos },
            { href: `/${idioma}/privacidad`, texto: dic.legales.privacidad },
            // Nombre exacto que pide la Resolución 271/2020.
            { href: `/${idioma}/terminos`, texto: "Contratos de adhesión - Ley N° 24.240 de Defensa del Consumidor", lang: "es" },
          ].map((l) => (
            <li key={l.texto}>
              <Link href={l.href} lang={l.lang} className="inline-flex min-h-11 items-center text-base underline decoration-rosa decoration-2 underline-offset-4 sm:px-2">
                {l.texto}
              </Link>
            </li>
          ))}
          {/* La Disposición 954/2025 pide este nombre exacto y que se destaque: hubo multas por
              mostrarlo con el mismo tamaño y letra que los otros links. No igualarlo al resto. */}
          <li>
            <Link
              href={`/${idioma}/arrepentimiento`}
              className="inline-flex min-h-11 items-center text-lg font-bold underline decoration-chocolate decoration-2 underline-offset-4 sm:px-2"
            >
              <span>
                <span lang="es">BOTÓN DE ARREPENTIMIENTO</span>
                {idioma !== "es" && ` (${dic.arrepentimiento.titulo})`}
              </span>
            </Link>
          </li>
        </ul>
      </nav>

      {/* A la izquierda a propósito: abajo a la derecha flota el botón de WhatsApp. */}
      <div className="mx-auto mt-6 flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:px-6 lg:mt-0">
        <div className="flex items-center gap-3">
          <Image src="/marca/logo.jpg" alt="" width={44} height={44} className="size-11 rounded-full ring-2 ring-rosa" />
          <p className="leading-snug">
            <span className="block italic">{dic.sitio.titulo}</span>
            <span className="block text-base text-chocolate-suave">{dic.pie.lugar}</span>
          </p>
        </div>

        <nav aria-label={dic.pie.redes}>
          <ul className="-mx-3 flex">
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

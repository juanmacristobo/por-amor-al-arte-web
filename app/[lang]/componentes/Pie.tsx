import Link from "next/link";
import { FACEBOOK_URL, INSTAGRAM_URL, TIKTOK_URL } from "@/lib/config";
import type { Idioma } from "@/lib/idiomas";
import type { Diccionario } from "../diccionarios";
import { LogoRed, type Red } from "./iconos";

const REDES: { red: Red; nombre: string; url: string }[] = [
  { red: "instagram", nombre: "Instagram", url: INSTAGRAM_URL },
  { red: "facebook", nombre: "Facebook", url: FACEBOOK_URL },
  { red: "tiktok", nombre: "TikTok", url: TIKTOK_URL },
];

export function Pie({ idioma, dic }: { idioma: Idioma; dic: Diccionario }) {
  return (
    <footer className="bg-lino text-center">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <p className="letra text-4xl sm:text-5xl">{dic.pie.contacto}</p>
        <ul className="mt-6 flex justify-center gap-4">
          {REDES.map((r) => (
            <li key={r.red}>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={r.nombre}
                title={r.nombre}
                className="grid size-13 place-items-center rounded-full bg-oliva-hondo text-hilo hover:bg-musgo"
              >
                <LogoRed red={r.red} className="size-6" />
              </a>
            </li>
          ))}
        </ul>

        <nav aria-label={dic.legales.etiqueta} className="mt-8">
          <ul className="flex flex-col items-center sm:flex-row sm:flex-wrap sm:justify-center">
            {[
              { href: `/${idioma}/terminos`, texto: dic.legales.terminos },
              { href: `/${idioma}/privacidad`, texto: dic.legales.privacidad },
              // Nombre exacto que pide la Resolución 271/2020.
              { href: `/${idioma}/terminos`, texto: "Contratos de adhesión - Ley N° 24.240 de Defensa del Consumidor", lang: "es" },
            ].map((l) => (
              <li key={l.texto}>
                <Link
                  href={l.href}
                  lang={l.lang}
                  className="inline-flex min-h-11 items-center px-2 text-base underline decoration-cuarzo decoration-2 underline-offset-4"
                >
                  {l.texto}
                </Link>
              </li>
            ))}
            {/* La Disposición 954/2025 pide este nombre exacto y que se destaque: hubo multas por
                mostrarlo con el mismo tamaño y letra que los otros links. No igualarlo al resto. */}
            <li>
              <Link
                href={`/${idioma}/arrepentimiento`}
                className="inline-flex min-h-11 items-center px-2 text-lg font-bold underline decoration-musgo decoration-2 underline-offset-4"
              >
                <span>
                  <span lang="es">BOTÓN DE ARREPENTIMIENTO</span>
                  {idioma !== "es" && ` (${dic.arrepentimiento.titulo})`}
                </span>
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* El espacio de abajo es para que el botón de WhatsApp no tape el texto en celular. */}
      <p className="bg-rubor px-4 pt-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-base sm:pb-3">
        {dic.sitio.titulo}, {dic.pie.lugar}
      </p>
    </footer>
  );
}

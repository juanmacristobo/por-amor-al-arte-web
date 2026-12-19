"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IDIOMAS, type Idioma } from "@/lib/idiomas";

const NOMBRES: Record<Idioma, string> = { es: "Español", en: "English", it: "Italiano" };

// Cambia solo el idioma de la URL actual: /es/algo -> /en/algo.
export function SelectorIdioma({ actual, etiqueta }: { actual: Idioma; etiqueta: string }) {
  const ruta = usePathname();
  const resto = ruta.split("/").slice(2).join("/");

  return (
    <nav aria-label={etiqueta} className="flex items-center gap-1">
      {IDIOMAS.map((idioma) => (
        <Link
          key={idioma}
          href={`/${idioma}${resto ? `/${resto}` : ""}`}
          hrefLang={idioma}
          lang={idioma}
          title={NOMBRES[idioma]}
          aria-label={NOMBRES[idioma]}
          aria-current={idioma === actual ? "true" : undefined}
          className={
            "inline-flex min-h-11 min-w-9 items-center justify-center rounded-full px-1.5 text-base " +
            (idioma === actual
              ? "font-bold underline decoration-rosa decoration-2 underline-offset-4"
              : "text-chocolate-suave hover:text-chocolate")
          }
        >
          {idioma}
        </Link>
      ))}
    </nav>
  );
}

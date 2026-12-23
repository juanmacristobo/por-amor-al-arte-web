"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IDIOMAS, type Idioma } from "@/lib/idiomas";
import { Flecha, MenuDesplegable } from "./MenuDesplegable";

const NOMBRES: Record<Idioma, string> = { es: "Español", en: "English", it: "Italiano" };

/** Los idiomas, cada uno con el link a esta misma página: /es/algo -> /en/algo. */
export function ListaIdiomas({ actual }: { actual: Idioma }) {
  const ruta = usePathname();
  const resto = ruta.split("/").slice(2).join("/");

  return (
    <ul>
      {IDIOMAS.map((idioma) => (
        <li key={idioma}>
          <Link
            href={`/${idioma}${resto ? `/${resto}` : ""}`}
            hrefLang={idioma}
            lang={idioma}
            aria-current={idioma === actual ? "true" : undefined}
            className={
              "flex min-h-11 items-center rounded-sm px-3 uppercase hover:bg-rubor " + (idioma === actual ? "font-bold" : "")
            }
          >
            {NOMBRES[idioma]}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SelectorIdioma({ actual, etiqueta }: { actual: Idioma; etiqueta: string }) {
  return (
    <MenuDesplegable
      etiqueta={`${etiqueta}: ${NOMBRES[actual]}`}
      claseBoton="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 uppercase hover:bg-rubor"
      boton={
        <>
          {NOMBRES[actual]}
          <Flecha />
        </>
      }
    >
      <div className="w-36">
        <ListaIdiomas actual={actual} />
      </div>
    </MenuDesplegable>
  );
}

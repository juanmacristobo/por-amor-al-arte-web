"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { IDIOMAS, type Idioma } from "@/lib/idiomas";
import { Flecha, MenuDesplegable } from "./MenuDesplegable";

const NOMBRES: Record<Idioma, string> = { es: "Español", en: "English", pt: "Português" };

/** Los idiomas, cada uno con el link a esta misma página: /es/algo -> /en/algo. */
export function ListaIdiomas({ actual }: { actual: Idioma }) {
  const ruta = usePathname();
  const router = useRouter();
  const resto = ruta.split("/").slice(2).join("/");

  return (
    <ul>
      {IDIOMAS.map((idioma) => (
        <li key={idioma}>
          <Link
            href={`/${idioma}${resto ? `/${resto}` : ""}`}
            // Sin esto se perdería, por ejemplo, la clave del link de una compra.
            onClick={(e) => {
              if (!window.location.search || e.ctrlKey || e.metaKey || e.shiftKey) return;
              e.preventDefault();
              router.push(e.currentTarget.getAttribute("href") + window.location.search);
            }}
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
      claseBoton="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 uppercase hover:bg-hilo"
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

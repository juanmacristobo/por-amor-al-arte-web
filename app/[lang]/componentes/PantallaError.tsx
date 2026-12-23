"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { esIdioma, IDIOMA_BASE } from "@/lib/idiomas";
import { TEXTOS_ERROR } from "@/lib/textos-error";
import { PantallaAviso, botonPrincipal, botonSecundario } from "./PantallaAviso";

// Error inesperado: `retry` vuelve a pedirle la página al servidor.
export function PantallaError({ error, retry }: { error: unknown; retry: () => void }) {
  const { lang } = useParams<{ lang: string }>();
  const idioma = esIdioma(lang) ? lang : IDIOMA_BASE;
  const t = TEXTOS_ERROR[idioma];
  useEffect(() => console.error(error), [error]);

  return (
    <PantallaAviso titulo={t.titulo} texto={t.texto}>
      <button type="button" onClick={() => retry()} className={botonPrincipal}>
        {t.reintentar}
      </button>
      {/* <a> y no <Link>: recarga todo, así sirve aunque el error haya sido en la misma portada. */}
      <a href={`/${idioma}`} className={botonSecundario}>
        {t.inicio}
      </a>
    </PantallaAviso>
  );
}

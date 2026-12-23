"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { CabeceraPanel } from "./CabeceraPanel";
import { botonPrincipal, botonSecundario } from "./estilos";

export default function ErrorEnElPanel({ error, retry }: { error: unknown; retry: () => void }) {
  const { lang } = useParams<{ lang: string }>();
  useEffect(() => console.error(error), [error]);

  return (
    <CabeceraPanel titulo="Algo falló en el panel" seccion="inicio">
      <p className="mt-3">Si estabas guardando o borrando algo, fijate si quedó hecho antes de repetirlo.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className={botonPrincipal}
        >
          Probar de nuevo
        </button>
        {/* <a> y no <Link>: recarga todo, así sirve aunque el error haya sido en esta misma página. */}
        <a
          href={`/${lang}/admin`}
          className={`inline-flex items-center ${botonSecundario}`}
        >
          Volver al panel
        </a>
      </div>
    </CabeceraPanel>
  );
}

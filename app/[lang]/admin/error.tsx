"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";

export default function ErrorEnElPanel({ error, retry }: { error: unknown; retry: () => void }) {
  const { lang } = useParams<{ lang: string }>();
  useEffect(() => console.error(error), [error]);

  return (
    <section>
      <h1 className="text-3xl font-semibold">Algo falló en el panel</h1>
      <p className="mt-3">Si estabas guardando o borrando algo, fijate si quedó hecho antes de repetirlo.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave"
        >
          Probar de nuevo
        </button>
        {/* <a> y no <Link>: recarga todo, así sirve aunque el error haya sido en esta misma página. */}
        <a
          href={`/${lang}/admin`}
          className="inline-flex min-h-12 items-center rounded-full border-2 border-chocolate px-6 text-lg font-medium hover:bg-rubor"
        >
          Volver al panel
        </a>
      </div>
    </section>
  );
}

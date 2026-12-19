"use client";

import { useActionState } from "react";
import { guardarAjustesAccion, type EstadoAjustes } from "./acciones";

export function FormAjustes({ whatsapp }: { whatsapp: string }) {
  const [estado, accion, guardando] = useActionState<EstadoAjustes, FormData>(guardarAjustesAccion, null);

  return (
    <form action={accion} className="mt-6 max-w-lg space-y-6">
      <div>
        <label htmlFor="whatsapp" className="block font-medium">
          Número de WhatsApp
        </label>
        <p id="ayuda-whatsapp" className="mt-1 text-chocolate-suave">
          Con código de país. Los botones de WhatsApp del sitio abren un chat con este número.
        </p>
        <input
          id="whatsapp"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          defaultValue={whatsapp ? `+${whatsapp}` : ""}
          aria-describedby="ayuda-whatsapp"
          className="mt-2 min-h-12 w-full rounded-lg border-2 border-chocolate/40 bg-white px-4 text-base focus:border-chocolate"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={guardando}
          className="min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave disabled:opacity-60"
        >
          {guardando ? "Guardando…" : "Guardar ajustes"}
        </button>
        <p role="status" className={estado?.ok === false ? "font-medium text-red-800" : "font-medium"}>
          {estado?.mensaje}
        </p>
      </div>
    </form>
  );
}

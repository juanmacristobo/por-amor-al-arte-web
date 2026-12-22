"use client";

import { useActionState } from "react";
import type { Estado } from "@/lib/panel";
import { botonPrincipal, campo, Mensaje } from "../patrones/Formularios";
import { actualizarAhora, conectarInstagram, guardarAvisos } from "./accionesInstagram";

const botonSecundario = "min-h-12 rounded-full border-2 border-chocolate px-6 text-lg font-medium hover:bg-rubor disabled:opacity-60";

export function FormInstagram({ conectado, emailAvisos }: { conectado: boolean; emailAvisos: string }) {
  const [estadoActualizar, actualizar, actualizando] = useActionState<Estado>(actualizarAhora, null);
  const [estadoToken, conectar, conectando] = useActionState<Estado, FormData>(conectarInstagram, null);
  const [estadoAvisos, avisos, guardando] = useActionState<Estado, FormData>(guardarAvisos, null);

  const formToken = (
    <form action={conectar} className="space-y-4">
      <div>
        <label htmlFor="token" className="block font-medium">
          Token de Instagram
        </label>
        <p id="ayuda-token" className="mt-1 text-chocolate-suave">
          Es la llave que da Meta para leer los posteos. Pegala entera. Por seguridad, después no se vuelve a mostrar.
        </p>
        <input id="token" name="token" type="password" autoComplete="off" required aria-describedby="ayuda-token" className={campo} />
      </div>
      <button type="submit" disabled={conectando} className={botonPrincipal}>
        {conectando ? "Conectando…" : "Conectar Instagram"}
      </button>
      <Mensaje estado={estadoToken} />
    </form>
  );

  return (
    <div className="mt-6 max-w-lg space-y-8">
      {conectado ? (
        <>
          <form action={actualizar} className="space-y-3">
            <button type="submit" disabled={actualizando} className={botonSecundario}>
              {actualizando ? "Actualizando…" : "Actualizar ahora"}
            </button>
            <Mensaje estado={estadoActualizar} />
          </form>
          <details className="rounded-lg border-2 border-crema bg-white px-4 py-3">
            <summary className="flex min-h-11 cursor-pointer items-center font-medium">Volver a conectar con otro token</summary>
            <div className="mt-3 pb-2">{formToken}</div>
          </details>
        </>
      ) : (
        formToken
      )}

      <form action={avisos} className="space-y-4">
        <div>
          <label htmlFor="email_avisos" className="block font-medium">
            Email para avisos
          </label>
          <p id="ayuda-avisos" className="mt-1 text-chocolate-suave">
            Si Instagram deja de actualizarse por más de un día, llega un aviso a esta dirección.
          </p>
          <input
            id="email_avisos"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={emailAvisos}
            aria-describedby="ayuda-avisos"
            className={campo}
          />
        </div>
        <button type="submit" disabled={guardando} className={botonSecundario}>
          {guardando ? "Guardando…" : "Guardar email"}
        </button>
        <Mensaje estado={estadoAvisos} />
      </form>
    </div>
  );
}

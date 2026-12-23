"use client";

import { useActionState } from "react";
import type { Estado } from "@/lib/panel";
import { Desplegable } from "../Desplegable";
import { ayuda, botonPrincipal, botonSecundario, campo } from "../estilos";
import { Mensaje } from "../patrones/Formularios";
import { actualizarAhora, conectarInstagram, guardarAvisos } from "./accionesInstagram";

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
        <p id="ayuda-token" className={ayuda}>
          La llave que da Meta para leer los posteos. Pegala entera: por seguridad, no se vuelve a mostrar.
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
    <div className="mt-4 max-w-lg space-y-5">
      {conectado ? (
        <>
          <form action={actualizar} className="space-y-3">
            <button type="submit" disabled={actualizando} className={botonSecundario}>
              {actualizando ? "Actualizando…" : "Actualizar ahora"}
            </button>
            <Mensaje estado={estadoActualizar} />
          </form>
          <Desplegable variante="sutil" titulo="Volver a conectar con otro token">
            {formToken}
          </Desplegable>
        </>
      ) : (
        formToken
      )}

      <form action={avisos} className="space-y-4">
        <div>
          <label htmlFor="email_avisos" className="block font-medium">
            Email para avisos
          </label>
          <p id="ayuda-avisos" className={ayuda}>
            Si Instagram deja de actualizarse por más de un día, te avisamos acá.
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

"use client";

import { useActionState, useEffect, useRef } from "react";
import type { Estado } from "@/lib/panel";
import { Mensaje, areaTexto, botonPrincipal, campo } from "../patrones/Formularios";
import { agregarClase, agregarModulo, editarClase, renombrarModulo } from "./acciones";

const NOMBRES = { en: "inglés", it: "italiano" } as const;

// Limpia el formulario cuando se guardó bien, para cargar el siguiente.
function useLimpiarAlGuardar(estado: Estado) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok) form.current?.reset();
  }, [estado]);
  return form;
}

export function FormModulo({ id }: { id: number }) {
  const [estado, accion, guardando] = useActionState<Estado, FormData>(agregarModulo, null);
  const form = useLimpiarAlGuardar(estado);
  return (
    <form ref={form} action={accion} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <input type="hidden" name="id" value={id} />
      <div className="flex-1">
        <label htmlFor="modulo_nuevo" className="block font-medium">
          Nombre del módulo
        </label>
        <input id="modulo_nuevo" name="titulo_es" required maxLength={150} placeholder="Por ejemplo: Puntos básicos" className={campo} />
      </div>
      <button type="submit" disabled={guardando} className={botonPrincipal}>
        {guardando ? "Agregando…" : "Agregar módulo"}
      </button>
      <Mensaje estado={estado} />
    </form>
  );
}

export function FormRenombrarModulo({ modulo, titulo }: { modulo: number; titulo: Record<string, string> }) {
  const [estado, accion, guardando] = useActionState<Estado, FormData>(renombrarModulo, null);
  return (
    <form action={accion} className="mt-3 space-y-4">
      <input type="hidden" name="modulo" value={modulo} />
      {(["es", "en", "it"] as const).map((i) => (
        <div key={i}>
          <label htmlFor={`m${modulo}_${i}`} className="block font-medium">
            Nombre{i === "es" ? "" : ` en ${NOMBRES[i]} (opcional)`}
          </label>
          <input
            id={`m${modulo}_${i}`}
            name={`titulo_${i}`}
            required={i === "es"}
            maxLength={150}
            defaultValue={titulo[i] ?? ""}
            className={campo}
          />
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={guardando} className={botonPrincipal}>
          {guardando ? "Guardando…" : "Guardar nombre"}
        </button>
        <Mensaje estado={estado} />
      </div>
    </form>
  );
}

export function FormClaseNueva({ modulo }: { modulo: number }) {
  const [estado, accion, guardando] = useActionState<Estado, FormData>(agregarClase, null);
  const form = useLimpiarAlGuardar(estado);
  const p = `c${modulo}`;
  return (
    <form ref={form} action={accion} className="space-y-4">
      <input type="hidden" name="modulo" value={modulo} />
      <div>
        <label htmlFor={`${p}_titulo`} className="block font-medium">
          Nombre de la clase
        </label>
        <input id={`${p}_titulo`} name="titulo_es" required maxLength={150} placeholder="Por ejemplo: Cadeneta y punto bajo" className={campo} />
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
        <div>
          <label htmlFor={`${p}_video`} className="block font-medium">
            Link del video de YouTube
          </label>
          <input id={`${p}_video`} name="video" type="url" inputMode="url" placeholder="https://youtu.be/…" className={campo} />
        </div>
        <div>
          <label htmlFor={`${p}_min`} className="block font-medium">
            Minutos
          </label>
          <input id={`${p}_min`} name="minutos" inputMode="numeric" placeholder="25" className={campo} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={guardando} className={botonPrincipal}>
          {guardando ? "Agregando…" : "Agregar clase"}
        </button>
        <Mensaje estado={estado} />
      </div>
    </form>
  );
}

type ValoresClase = {
  clase: number;
  titulo: Record<string, string>;
  descripcion: Record<string, string>;
  video: string;
  minutos: string;
};

export function FormClase({ valores }: { valores: ValoresClase }) {
  const [estado, accion, guardando] = useActionState<Estado, FormData>(editarClase, null);

  const textos = (i: "es" | "en" | "it") => (
    <div className="space-y-4">
      <div>
        <label htmlFor={`titulo_${i}`} className="block font-medium">
          Nombre de la clase{i === "es" ? "" : ` en ${NOMBRES[i]}`}
        </label>
        <input id={`titulo_${i}`} name={`titulo_${i}`} required={i === "es"} maxLength={150} defaultValue={valores.titulo[i] ?? ""} className={campo} />
      </div>
      <div>
        <label htmlFor={`descripcion_${i}`} className="block font-medium">
          Descripción{i === "es" ? " (opcional)" : ` en ${NOMBRES[i]}`}
        </label>
        <textarea id={`descripcion_${i}`} name={`descripcion_${i}`} defaultValue={valores.descripcion[i] ?? ""} className={areaTexto} />
      </div>
    </div>
  );

  return (
    <form action={accion} className="space-y-6">
      <input type="hidden" name="clase" value={valores.clase} />
      {textos("es")}
      <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
        <div>
          <label htmlFor="video" className="block font-medium">
            Link del video de YouTube
          </label>
          <p id="ayuda-video" className="mt-1 text-chocolate-suave">
            Subilo a YouTube como «No listado» y pegá acá el link de «Compartir».
          </p>
          <input id="video" name="video" type="url" inputMode="url" aria-describedby="ayuda-video" defaultValue={valores.video} className={campo} />
        </div>
        <div className="sm:pt-[1.75rem]">
          <label htmlFor="minutos" className="block font-medium">
            Minutos
          </label>
          <input id="minutos" name="minutos" inputMode="numeric" defaultValue={valores.minutos} className={campo} />
        </div>
      </div>

      <details className="rounded-lg border-2 border-crema bg-white px-4 py-3">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium">Inglés e italiano (opcional)</summary>
        <div className="mt-4 space-y-6">
          {textos("en")}
          {textos("it")}
        </div>
      </details>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-crema bg-hilo/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:mx-0 sm:rounded-lg">
        <button type="submit" disabled={guardando} className={botonPrincipal}>
          {guardando ? "Guardando…" : "Guardar clase"}
        </button>
        <Mensaje estado={estado} />
      </div>
    </form>
  );
}

"use client";

import { useActionState, useEffect, useRef } from "react";
import { crearHorario, editarHorario, type EstadoHorario } from "./acciones";
import { botonPrincipal, campo } from "../estilos";
import { NOMBRE_DIA, NOMBRE_LUGAR } from "./textos";

type Valores = { id: number; dia: string; hora: string; lugar: string; hayCupo: boolean; nota: string | null };

// Sirve para agregar (sin `horario`) y para editar (con `horario`).
export function FormHorario({ horario, idioma }: { horario?: Valores; idioma: string }) {
  const [estado, accion, guardando] = useActionState<EstadoHorario, FormData>(
    horario ? editarHorario : crearHorario,
    null,
  );
  const form = useRef<HTMLFormElement>(null);

  // Después de agregar uno, el formulario queda limpio para cargar el siguiente.
  useEffect(() => {
    if (estado?.ok && !horario) form.current?.reset();
  }, [estado, horario]);

  return (
    <form ref={form} action={accion} className="grid grid-cols-2 gap-x-3 gap-y-4">
      {horario && <input type="hidden" name="id" value={horario.id} />}
      <input type="hidden" name="idioma" value={idioma} />

      <div>
        <label htmlFor="dia" className="block font-medium">
          Día
        </label>
        <select id="dia" name="dia" required defaultValue={horario?.dia ?? ""} className={campo}>
          <option value="" disabled>
            Elegí un día
          </option>
          {Object.entries(NOMBRE_DIA).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="hora" className="block font-medium">
          Hora
        </label>
        <input
          id="hora"
          name="hora"
          type="time"
          required
          step={300}
          defaultValue={horario ? horario.hora.padStart(5, "0") : ""}
          className={campo}
        />
      </div>

      <fieldset className="col-span-2">
        <legend className="font-medium">Lugar</legend>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          {Object.entries(NOMBRE_LUGAR).map(([valor, texto]) => (
            <label
              key={valor}
              className="flex min-h-12 flex-1 cursor-pointer items-center gap-3 rounded-lg border-2 border-oliva-hondo/40 bg-white px-4 has-checked:border-oliva-hondo has-checked:bg-rubor"
            >
              <input
                type="radio"
                name="lugar"
                value={valor}
                required
                defaultChecked={horario?.lugar === valor}
                className="size-5 accent-musgo"
              />
              {texto}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex min-h-12 cursor-pointer items-center gap-3 col-span-2">
        <input
          type="checkbox"
          name="hayCupo"
          defaultChecked={horario ? horario.hayCupo : true}
          className="size-6 accent-musgo"
        />
        <span className="font-medium">Hay lugar</span>
      </label>

      <div className="col-span-2">
        <label htmlFor="nota" className="block font-medium">
          Nota <span className="font-normal text-musgo-suave">(opcional, solo la ves vos)</span>
        </label>
        <input id="nota" name="nota" maxLength={300} defaultValue={horario?.nota ?? ""} className={campo} />
      </div>

      <div className="flex flex-wrap items-center gap-4 col-span-2">
        <button
          type="submit"
          disabled={guardando}
          className={botonPrincipal}
        >
          {guardando ? "Guardando…" : horario ? "Guardar cambios" : "Agregar horario"}
        </button>
        <p role="status" className={"font-medium " + (estado?.ok === false ? "text-red-800" : "text-green-800")}>
          {estado?.mensaje}
        </p>
      </div>
    </form>
  );
}

import Link from "next/link";
import { asegurarAdmin } from "@/lib/admin";
import { leerTodosLosHorarios } from "@/lib/horarios";
import { idiomaActual } from "../../diccionarios";
import { alternarActivo, alternarCupo, borrarHorario } from "./acciones";
import { BotonConfirmar } from "../BotonConfirmar";
import { FormHorario } from "./FormHorario";
import { NOMBRE_DIA, NOMBRE_LUGAR } from "./textos";

export default async function PaginaHorarios() {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const lista = await leerTodosLosHorarios();

  return (
    <section>
      <h1 className="text-3xl font-semibold">Horarios</h1>
      <p className="mt-3 max-w-prose">
        Los horarios de tus clases presenciales. Tocá «Hay lugar» o «Completo» para cambiarlo al instante. Los ocultos no
        aparecen en el sitio.
      </p>

      {lista.length === 0 ? (
        <p className="mt-6 rounded-lg bg-rubor px-5 py-4">Todavía no cargaste horarios. Agregá el primero acá abajo.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {lista.map((h) => {
            const descripcion = `${NOMBRE_DIA[h.dia].toLowerCase()} ${h.hora}`;
            return (
              <li
                key={h.id}
                className={"rounded-lg border-2 px-4 py-4 sm:px-5 " + (h.activo ? "border-crema bg-white" : "border-dashed border-chocolate/30")}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className="text-xl font-semibold">
                    {NOMBRE_DIA[h.dia]} {h.hora}
                  </p>
                  <p className="text-chocolate-suave">{NOMBRE_LUGAR[h.lugar]}</p>
                </div>
                {!h.activo && <p className="mt-1 font-medium text-chocolate-suave">Oculto: no se ve en el sitio.</p>}
                {h.nota && <p className="mt-1 text-chocolate-suave">Nota: {h.nota}</p>}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <form action={alternarCupo}>
                    <input type="hidden" name="id" value={h.id} />
                    <button
                      type="submit"
                      aria-label={`${h.hayCupo ? "Hay lugar" : "Completo"}. Tocá para cambiar.`}
                      className={
                        "min-h-12 rounded-full px-5 font-semibold " +
                        (h.hayCupo ? "bg-menta/60 hover:bg-menta" : "bg-crema hover:bg-rosa-suave")
                      }
                    >
                      {h.hayCupo ? "Hay lugar" : "Completo"}
                    </button>
                  </form>
                  <Link
                    href={`/${idioma}/admin/horarios/${h.id}`}
                    className="inline-flex min-h-11 items-center rounded-full px-4 font-medium underline underline-offset-4 hover:bg-rubor"
                  >
                    Editar
                  </Link>
                  <form action={alternarActivo}>
                    <input type="hidden" name="id" value={h.id} />
                    <button
                      type="submit"
                      className="min-h-11 rounded-full px-4 font-medium underline underline-offset-4 hover:bg-rubor"
                    >
                      {h.activo ? "Ocultar" : "Mostrar"}
                    </button>
                  </form>
                  <form action={borrarHorario}>
                    <input type="hidden" name="id" value={h.id} />
                    <BotonConfirmar pregunta={`¿Borrar el horario del ${descripcion}? No se puede deshacer.`}>Borrar</BotonConfirmar>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-10 rounded-lg bg-rubor px-4 py-6 sm:px-6">
        <h2 className="mb-5 text-2xl font-semibold">Agregar un horario</h2>
        <FormHorario idioma={idioma} />
      </div>
    </section>
  );
}

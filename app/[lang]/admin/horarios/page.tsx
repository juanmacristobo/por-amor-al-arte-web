import Link from "next/link";
import { asegurarAdmin } from "@/lib/admin";
import { leerTodosLosHorarios } from "@/lib/horarios";
import { idiomaActual } from "../../diccionarios";
import { alternarActivo, alternarCupo, borrarHorario } from "./acciones";
import { BotonConfirmar } from "../BotonConfirmar";
import { CabeceraPanel } from "../CabeceraPanel";
import { Desplegable } from "../Desplegable";
import { ayuda, botonTexto, contenido, vacio } from "../estilos";
import { FormHorario } from "./FormHorario";
import { NOMBRE_DIA, NOMBRE_LUGAR } from "./textos";

export default async function PaginaHorarios() {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const lista = await leerTodosLosHorarios();

  return (
    <>
      <CabeceraPanel titulo="Horarios" seccion="horarios">
        <p className="mt-2 text-pretty">Tocá «Hay lugar» o «Completo» para cambiarlo al instante.</p>
      </CabeceraPanel>

      <div className={contenido}>
        <Desplegable variante="accion" titulo="Agregar un horario" abierto={lista.length === 0}>
          <FormHorario idioma={idioma} />
        </Desplegable>

        {lista.length === 0 ? (
          <p className={`mt-5 ${vacio}`}>Todavía no cargaste horarios.</p>
        ) : (
          <ul className="mt-5 space-y-1.5">
            {lista.map((h) => {
              const horas = h.horaFin ? `de ${h.hora} a ${h.horaFin}` : h.hora;
              const descripcion = `${NOMBRE_DIA[h.dia].toLowerCase()} ${horas}`;
              return (
                <li
                  key={h.id}
                  className={"px-4 pt-3 pb-1 sm:px-5 " + (h.activo ? "bg-lino" : "outline-2 -outline-offset-2 outline-dashed outline-oliva")}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xl leading-snug font-bold">
                        {NOMBRE_DIA[h.dia]} {horas}
                      </p>
                      <p className={ayuda}>{NOMBRE_LUGAR[h.lugar]}</p>
                    </div>
                    <form action={alternarCupo} className="shrink-0">
                      <input type="hidden" name="id" value={h.id} />
                      <button
                        type="submit"
                        aria-label={`${h.hayCupo ? "Hay lugar" : "Completo"}. Tocá para cambiar.`}
                        className="flex min-h-12 items-center gap-2.5 -mr-2 rounded-full px-2 font-semibold! hover:bg-white"
                      >
                        {h.hayCupo ? "Hay lugar" : "Completo"}
                        {/* Se ve como el interruptor del iPhone: prendido, hay lugar. */}
                        <span aria-hidden="true" className={"flex h-7 w-12 rounded-full p-0.5 " + (h.hayCupo ? "justify-end bg-green-700" : "bg-oliva")}>
                          <span className="size-6 rounded-full bg-white" />
                        </span>
                      </button>
                    </form>
                  </div>
                  {!h.horaFin && <p className="mt-1 font-semibold">Falta a qué hora termina: tocá «Editar».</p>}
                  {!h.activo && <p className="mt-1 font-semibold">Oculto: no se ve en el sitio.</p>}
                  {h.nota && <p className={`mt-1 ${ayuda}`}>Nota: {h.nota}</p>}

                  <div className="mt-1 -ml-3 flex flex-wrap">
                    <Link href={`/${idioma}/admin/horarios/${h.id}`} className={botonTexto}>
                      Editar
                    </Link>
                    <form action={alternarActivo}>
                      <input type="hidden" name="id" value={h.id} />
                      <button type="submit" className={botonTexto}>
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
      </div>
    </>
  );
}

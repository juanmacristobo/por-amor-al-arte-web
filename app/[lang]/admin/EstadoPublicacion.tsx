import { PUBLICACION } from "./estilos";
import { BotonPublicar } from "./patrones/Formularios";

// Arriba de todo en la edición: si se ve o no en el sitio, y el botón para cambiarlo.
export function EstadoPublicacion({
  id,
  publicado,
  curso = false,
  hacenFalta,
}: {
  id: number;
  publicado: boolean;
  curso?: boolean;
  hacenFalta: string;
}) {
  const e = PUBLICACION[publicado ? "publicado" : "borrador"];
  return (
    <div className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border-2 px-4 py-4 sm:px-5 ${e.caja}`}>
      <div className="min-w-0 flex-1 basis-60">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className={`rounded-full px-3 py-0.5 font-semibold ${e.etiqueta}`}>{e.texto}</span>
          <span className="font-medium">{publicado ? "Se ve en el sitio" : "Todavía no se ve en el sitio"}</span>
        </p>
        {!publicado && <p className="mt-2 text-base">Para publicarlo hace falta {hacenFalta}.</p>}
      </div>
      <BotonPublicar id={id} publicado={publicado} curso={curso} />
    </div>
  );
}

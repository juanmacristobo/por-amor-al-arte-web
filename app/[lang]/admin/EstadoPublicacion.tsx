import { PUBLICACION } from "./estilos";
import { FranjaEstado } from "./FranjaEstado";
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
    <div className={e.fondo}>
      <FranjaEstado
        texto={e.texto}
        detalle={publicado ? "Se ve en el sitio" : "Todavía no se ve en el sitio"}
        className={e.etiqueta}
      />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-5">
        {!publicado && <p className="min-w-0 flex-1 basis-60 leading-snug">Para publicarlo hace falta {hacenFalta}.</p>}
        <BotonPublicar id={id} publicado={publicado} curso={curso} />
      </div>
    </div>
  );
}

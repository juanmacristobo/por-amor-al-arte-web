import { Volver } from "../componentes/PaginaInterna";
import { FONDO, type Seccion } from "./estilos";
import { NavPanel } from "./NavPanel";

// Lo de arriba de cada pantalla: el título en un bloque de color, como en el sitio pero más bajo, y abajo el menú.
export function CabeceraPanel({
  titulo,
  seccion,
  volver,
  children,
}: {
  titulo: string;
  seccion: Seccion;
  /** Las pantallas de edición llevan arriba el link a la lista. */
  volver?: { href: string; texto: string };
  children?: React.ReactNode;
}) {
  return (
    <>
      {volver && <Volver href={volver.href}>{volver.texto}</Volver>}
      <div className="space-y-1.5 border-b-6 border-white bg-white">
        <div className={`px-4 py-6 text-center sm:px-6 sm:py-8 ${FONDO[seccion]}`}>
          <div className="mx-auto max-w-[44rem]">
            <h1 className="letra text-5xl text-balance break-words sm:text-6xl">{titulo}</h1>
            {children}
          </div>
        </div>
        <NavPanel />
      </div>
    </>
  );
}

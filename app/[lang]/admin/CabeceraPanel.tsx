import { Volver } from "../componentes/PaginaInterna";
import { FONDO, type Seccion } from "./estilos";

// El bloque de arriba de cada pantalla: como en las páginas del sitio, pero más bajo, para llegar antes a lo que se usa.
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
      <div className={`border-b-6 border-white px-4 py-6 text-center sm:px-6 sm:py-8 ${FONDO[seccion]}`}>
        <div className="mx-auto max-w-[44rem]">
          <h1 className="letra text-5xl text-balance break-words sm:text-6xl">{titulo}</h1>
          {children}
        </div>
      </div>
    </>
  );
}

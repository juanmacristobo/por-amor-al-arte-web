import type { Metadata } from "next";
import { listarCursosPublicos } from "@/lib/cursos";
import { getDiccionario, idiomaActual } from "../../diccionarios";
import { CabeceraPagina } from "../../componentes/PaginaInterna";
import { TarjetaCurso } from "../../componentes/TarjetaCurso";

export async function generateMetadata(): Promise<Metadata> {
  const dic = await getDiccionario();
  return { title: `${dic.cursos.titulo} | ${dic.sitio.titulo}`, description: dic.cursos.bajada };
}

export default async function CatalogoCursos() {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const cursos = await listarCursosPublicos(idioma);

  return (
    <main className="space-y-1.5 bg-white pb-1.5">
      <CabeceraPagina titulo={dic.cursos.titulo} fondo="rubor">
        <p className="mt-3 text-pretty">{dic.cursos.bajada}</p>
      </CabeceraPagina>
      <div className="bg-hilo px-4 py-10 sm:px-6 sm:py-14">
        {cursos.length === 0 ? (
          <p className="mx-auto max-w-[40rem] text-center text-pretty">{dic.cursos.vacio}</p>
        ) : (
          <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-10 lg:gap-12">
            {cursos.map((c, i) => (
              <li key={c.id} className="w-full lg:w-[calc(50%-1.5rem)]">
                <TarjetaCurso curso={c} idioma={idioma} dic={dic} prioridad={i < 2} Titulo="h2" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

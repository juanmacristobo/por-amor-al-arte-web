import type { Metadata } from "next";
import { listarCursosPublicos } from "@/lib/cursos";
import { getDiccionario, idiomaActual } from "../../diccionarios";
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
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-[40rem]">
        <h1 className="text-5xl font-medium">{dic.cursos.titulo}</h1>
        <p className="mt-3 text-chocolate-suave text-pretty">{dic.cursos.bajada}</p>
      </div>
      {cursos.length === 0 ? (
        <p className="mt-10 max-w-[40rem] rounded-lg bg-rubor px-5 py-4">{dic.cursos.vacio}</p>
      ) : (
        <ul className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-12">
          {cursos.map((c) => (
            <li key={c.id}>
              <TarjetaCurso curso={c} idioma={idioma} dic={dic} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

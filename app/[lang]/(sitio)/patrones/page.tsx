import type { Metadata } from "next";
import { listarPatronesPublicos } from "@/lib/patrones";
import { getDiccionario, idiomaActual } from "../../diccionarios";
import { TarjetaPatron } from "../../componentes/TarjetaPatron";

export async function generateMetadata(): Promise<Metadata> {
  const dic = await getDiccionario();
  return { title: `${dic.patrones.titulo} | ${dic.sitio.titulo}`, description: dic.patrones.bajada };
}

export default async function Catalogo() {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const patrones = await listarPatronesPublicos(idioma);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-[40rem]">
        <h1 className="text-5xl font-medium">{dic.patrones.titulo}</h1>
        <p className="mt-3 text-chocolate-suave text-pretty">{dic.patrones.bajada}</p>
      </div>
      {patrones.length === 0 ? (
        <p className="mt-10 max-w-[40rem] rounded-lg bg-rubor px-5 py-4">{dic.patrones.vacio}</p>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {patrones.map((p) => (
            <li key={p.id}>
              <TarjetaPatron patron={p} idioma={idioma} dic={dic} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

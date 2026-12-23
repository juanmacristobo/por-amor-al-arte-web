import type { Metadata } from "next";
import { listarPatronesPublicos } from "@/lib/patrones";
import { getDiccionario, idiomaActual } from "../../diccionarios";
import { CabeceraPagina } from "../../componentes/PaginaInterna";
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
    <main className="space-y-1.5 bg-white pb-1.5">
      <CabeceraPagina titulo={dic.patrones.titulo} fondo="rubor">
        <p className="mt-3 text-pretty">{dic.patrones.bajada}</p>
      </CabeceraPagina>
      <div className="bg-hilo px-4 py-10 sm:px-6 sm:py-14">
        {patrones.length === 0 ? (
          <p className="mx-auto max-w-[40rem] text-center text-pretty">{dic.patrones.vacio}</p>
        ) : (
          // Con pocos patrones quedan centrados, igual que en la portada.
          <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-4 gap-y-10 sm:gap-x-6">
            {patrones.map((p, i) => (
              <li key={p.id} className="w-[calc(50%-0.5rem)] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]">
                <TarjetaPatron patron={p} idioma={idioma} dic={dic} prioridad={i < 2} Titulo="h2" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { usuarioActual } from "@/lib/admin";
import { comprasDe, formatearFecha } from "@/lib/compras";
import { completar, formatearPrecio } from "@/lib/formato";
import { getDiccionario, idiomaActual } from "../../diccionarios";
import { CabeceraPagina } from "../../componentes/PaginaInterna";
import { botonPrincipal, botonSecundario } from "../../componentes/PantallaAviso";
import { BotonEntrar } from "../../componentes/Sesion";

export const metadata: Metadata = { robots: { index: false } };

export default async function MisCompras() {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const t = dic.compra;
  const usuario = await usuarioActual();
  const lista = usuario ? await comprasDe(usuario.id, idioma) : [];

  return (
    <main className="space-y-1.5 bg-white pb-1.5">
      <CabeceraPagina titulo={t.misCompras} />
      <div className="bg-hilo px-4 py-8 sm:px-6 sm:py-10">
        {!usuario ? (
          <p className="text-center">
            <BotonEntrar className={botonPrincipal}>{t.entrar}</BotonEntrar>
          </p>
        ) : lista.length === 0 ? (
          <div className="text-center">
            <p>{t.sinCompras}</p>
            <Link href={`/${idioma}/patrones`} className={`mt-5 ${botonSecundario}`}>
              {t.verPatrones}
            </Link>
          </div>
        ) : (
          <ul className="mx-auto max-w-2xl divide-y divide-arena border-y border-arena">
            {lista.map((c) => (
              <li key={c.id}>
                <Link href={`/${idioma}/compras/${c.id}`} className="group flex items-center gap-4 py-4 sm:gap-6">
                  {c.portada ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.portada} alt="" className="aspect-[4/5] w-20 shrink-0 object-cover group-hover:opacity-90 sm:w-24" />
                  ) : (
                    <span className="aspect-[4/5] w-20 shrink-0 bg-arena sm:w-24" aria-hidden="true" />
                  )}
                  <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <span className="min-w-0">
                      <span className="block text-xl leading-tight font-medium group-hover:underline group-hover:decoration-cuarzo group-hover:decoration-2 group-hover:underline-offset-4">
                        {c.titulo}
                      </span>
                      <span className="mt-1 block text-musgo-suave">
                        {completar(t.numero, { n: String(c.id) })}, {formatearFecha(c.creadoEn, idioma)}
                      </span>
                    </span>
                    <span className="sm:text-right">
                      <span className="block">{formatearPrecio(c.montoCentavos / 100, c.moneda, idioma)}</span>
                      <span className={c.estado === "aprobada" ? "block font-medium" : "block text-musgo-suave"}>
                        {t.estados[c.estado]}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

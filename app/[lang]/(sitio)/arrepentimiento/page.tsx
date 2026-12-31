import type { Metadata } from "next";
import Link from "next/link";
import { usuarioActual } from "@/lib/admin";
import { leerAjustes } from "@/lib/ajustes";
import { compraPorClave, leerClave, leerCompra } from "@/lib/compras";
import { getDiccionario, idiomaActual } from "../../diccionarios";
import { CabeceraPagina, enlace, enlaceSuelto } from "../../componentes/PaginaInterna";
import { FormArrepentimiento } from "./FormArrepentimiento";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getDiccionario()).arrepentimiento.titulo} | Por Amor al Arte` };
}

export default async function PaginaArrepentimiento({ searchParams }: PageProps<"/[lang]/arrepentimiento">) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const t = dic.arrepentimiento;
  const [usuario, ajustes] = await Promise.all([usuarioActual(), leerAjustes()]);
  // Desde el detalle de una compra llega con el producto ya escrito, pero solo si es suya.
  const busqueda = await searchParams;
  const pedida = Number(busqueda.compra);
  const encontrada = usuario && Number.isInteger(pedida) ? await leerCompra(pedida, idioma) : null;
  const propia = encontrada?.usuarioId === usuario?.id ? encontrada : null;
  const compra = propia ?? (await compraPorClave(leerClave(busqueda.clave), idioma));

  return (
    <main className="space-y-1.5 bg-white pb-1.5">
      <CabeceraPagina titulo={t.titulo}>
        <p className="mt-4 text-xl text-pretty">{t.texto}</p>
        <p className="mt-2">
          <Link href={`/${idioma}/terminos#devoluciones`} className={enlaceSuelto}>
            {t.verPolitica}
          </Link>
        </p>
      </CabeceraPagina>
      <div className="bg-hilo px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-xl">
          <FormArrepentimiento
            idioma={idioma}
            email={compra?.email || (usuario?.primaryEmailAddress?.emailAddress ?? "")}
            producto={compra?.titulo ?? ""}
            numero={compra ? String(compra.id) : ""}
            whatsapp={ajustes.whatsapp}
            textos={t}
          />
          <p className="mt-6 text-musgo-suave">
            {t.datos}{" "}
            <Link href={`/${idioma}/privacidad`} className={`py-2.5 ${enlace}`}>
              {dic.legales.privacidad}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

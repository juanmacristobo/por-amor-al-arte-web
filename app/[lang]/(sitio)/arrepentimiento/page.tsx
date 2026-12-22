import type { Metadata } from "next";
import Link from "next/link";
import { usuarioActual } from "@/lib/admin";
import { leerAjustes } from "@/lib/ajustes";
import { leerCompra } from "@/lib/compras";
import { getDiccionario, idiomaActual } from "../../diccionarios";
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
  const pedida = Number((await searchParams).compra);
  const encontrada = usuario && Number.isInteger(pedida) ? await leerCompra(pedida, idioma) : null;
  const compra = encontrada?.usuarioId === usuario?.id ? encontrada : null;
  const link = "underline decoration-rosa decoration-2 underline-offset-4";

  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-4xl font-medium">{t.titulo}</h1>
      <p className="mt-3 text-xl">{t.texto}</p>
      <p className="mt-3">
        <Link href={`/${idioma}/terminos#devoluciones`} className={link}>
          {t.verPolitica}
        </Link>
      </p>
      <FormArrepentimiento
        idioma={idioma}
        email={compra?.email || (usuario?.primaryEmailAddress?.emailAddress ?? "")}
        producto={compra?.titulo ?? ""}
        numero={compra ? String(compra.id) : ""}
        whatsapp={ajustes.whatsapp}
        textos={t}
      />
      <p className="mt-6 text-chocolate-suave">
        {t.datos}{" "}
        <Link href={`/${idioma}/privacidad`} className={link}>
          {dic.legales.privacidad}
        </Link>
      </p>
    </main>
  );
}

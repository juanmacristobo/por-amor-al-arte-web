import type { Metadata } from "next";
import Link from "next/link";
import { SignInButton } from "@clerk/nextjs";
import { usuarioActual } from "@/lib/admin";
import { comprasDe, formatearFecha } from "@/lib/compras";
import { completar, formatearPrecio } from "@/lib/formato";
import { getDiccionario, idiomaActual } from "../../diccionarios";

export const metadata: Metadata = { robots: { index: false } };

export default async function MisCompras() {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const t = dic.compra;
  const usuario = await usuarioActual();
  const lista = usuario ? await comprasDe(usuario.id, idioma) : [];

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-4xl font-medium">{t.misCompras}</h1>

      {!usuario ? (
        <div className="mt-8">
          <SignInButton mode="modal">
            <button className="min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave">
              {t.entrar}
            </button>
          </SignInButton>
        </div>
      ) : lista.length === 0 ? (
        <div className="mt-8">
          <p>{t.sinCompras}</p>
          <Link
            href={`/${idioma}/patrones`}
            className="mt-4 inline-flex min-h-12 items-center rounded-full border-2 border-chocolate px-6 text-lg font-medium hover:bg-rubor"
          >
            {t.verPatrones}
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {lista.map((c) => (
            <li key={c.id}>
              <Link
                href={`/${idioma}/compras/${c.id}`}
                className="flex items-center gap-4 rounded-lg border-2 border-crema bg-white p-3 hover:border-rosa"
              >
                {c.portada ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.portada} alt="" className="aspect-[4/5] w-20 shrink-0 rounded-md object-cover sm:w-24" />
                ) : (
                  <span className="aspect-[4/5] w-20 shrink-0 rounded-md bg-crema sm:w-24" aria-hidden="true" />
                )}
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <span className="min-w-0">
                  <span className="block text-xl font-medium">{c.titulo}</span>
                  <span className="block text-chocolate-suave">
                    {completar(t.numero, { n: String(c.id) })}, {formatearFecha(c.creadoEn, idioma)}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block">{formatearPrecio(c.montoCentavos / 100, c.moneda, idioma)}</span>
                  <span className={c.estado === "aprobada" ? "block font-medium" : "block text-chocolate-suave"}>
                    {t.estados[c.estado]}
                  </span>
                </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

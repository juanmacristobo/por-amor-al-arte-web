import type { Metadata } from "next";
import Link from "next/link";
import { completar } from "@/lib/formato";
import { leerSuscripcion } from "@/lib/novedades";
import { getDiccionario, idiomaActual } from "../../../diccionarios";
import { confirmar } from "../acciones";

export const metadata: Metadata = { robots: { index: false }, referrer: "no-referrer" };

// Llega desde el email. Abrir el link no confirma nada: hay que tocar el botón, porque
// algunos programas de correo abren los links solos para revisarlos.
export default async function ConfirmarSuscripcion({ params, searchParams }: PageProps<"/[lang]/novedades/[token]">) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const t = dic.newsletter;
  const { token } = await params;
  const fallo = (await searchParams).error === "1";
  const suscripcion = await leerSuscripcion(token);

  const [titulo, texto] = !suscripcion
    ? [t.linkVencido, t.linkVencidoTexto]
    : suscripcion.confirmado && !fallo
      ? [t.confirmada, t.confirmadaTexto]
      : [t.confirmarTitulo, completar(t.confirmarTexto, { email: suscripcion.email })];
  const falta = suscripcion && (!suscripcion.confirmado || fallo);

  return (
    <main className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="text-4xl leading-tight font-medium text-balance">{titulo}</h1>
      <p className="mt-4 text-lg break-words text-pretty">{texto}</p>
      {falta ? (
        <form action={confirmar} className="mt-8">
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="idioma" value={idioma} />
          <button
            type="submit"
            className="min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave"
          >
            {t.confirmarBoton}
          </button>
          {fallo && (
            <p role="alert" className="mt-4 font-medium text-red-800">
              {t.confirmarError}
            </p>
          )}
        </form>
      ) : (
        <Link
          href={`/${idioma}`}
          className="mt-8 inline-flex min-h-12 items-center rounded-full border-2 border-chocolate px-6 text-lg font-medium hover:bg-rubor"
        >
          {t.irInicio}
        </Link>
      )}
    </main>
  );
}

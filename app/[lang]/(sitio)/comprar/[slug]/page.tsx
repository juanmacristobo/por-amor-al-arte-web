import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SignInButton } from "@clerk/nextjs";
import { and, eq } from "drizzle-orm";
import { productos, textosProducto } from "@/db/esquema";
import { accesoA } from "@/lib/acceso";
import { leerAjustes } from "@/lib/ajustes";
import { usuarioActual } from "@/lib/admin";
import { compraPendiente, urlProducto } from "@/lib/compras";
import { enlaceWhatsApp } from "@/lib/config";
import { getDB } from "@/lib/db";
import { formatearPrecio } from "@/lib/formato";
import { getDiccionario, idiomaActual } from "../../../diccionarios";
import { iniciarCompra } from "../../compras/acciones";

export const metadata: Metadata = { robots: { index: false } };

export default async function Comprar({ params, searchParams }: PageProps<"/[lang]/comprar/[slug]">) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const t = dic.compra;
  const { slug } = await params;

  const db = await getDB();
  const [producto] = await db
    .select()
    .from(productos)
    .where(and(eq(productos.slug, slug), eq(productos.estado, "publicado")));
  if (!producto || producto.gratis || producto.precioArsCentavos === null) notFound();

  const textos = await db.select().from(textosProducto).where(eq(textosProducto.productoId, producto.id));
  const titulo = (textos.find((x) => x.idioma === idioma) ?? textos.find((x) => x.idioma === "es"))?.titulo ?? "";
  const urlVolver = urlProducto(producto.tipo, producto.slug, idioma);

  const usuario = await usuarioActual();
  if (usuario) {
    const acceso = await accesoA(producto);
    if (acceso.puede) redirect(urlVolver);
    const pendiente = await compraPendiente(usuario.id, producto.id);
    // "Cambiar la forma de pago" vuelve acá, pero solo si todavía no pagó.
    const cambia = (await searchParams).cambiar === "1" && !pendiente?.avisoPagoEn;
    if (pendiente && !cambia) redirect(`/${idioma}/compras/${pendiente.id}`);
  }
  const { whatsapp, paypal } = await leerAjustes();
  const ars = formatearPrecio(producto.precioArsCentavos / 100, "ARS", idioma);
  const usd = producto.precioUsdCentavos && paypal ? formatearPrecio(producto.precioUsdCentavos / 100, "USD", idioma) : null;
  const metodos = [
    { id: "transferencia", precio: ars },
    { id: "efectivo", precio: ars },
    ...(usd ? [{ id: "paypal", precio: usd } as const] : []),
  ] as const;

  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <Link href={urlVolver} className="inline-flex min-h-11 items-center underline decoration-rosa decoration-2 underline-offset-4">
        {titulo}
      </Link>
      <h1 className="mt-4 text-4xl font-medium">{t.titulo}</h1>
      <p className="mt-2 text-2xl">
        {titulo}: {ars}
        {usd && <span className="text-chocolate-suave"> / {usd}</span>}
      </p>

      {!usuario ? (
        <div className="mt-8 rounded-lg bg-rubor px-5 py-5">
          <p>{t.entrarParaComprar}</p>
          <SignInButton mode="modal" forceRedirectUrl={`/${idioma}/comprar/${slug}`}>
            <button className="mt-4 min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave">
              {t.entrar}
            </button>
          </SignInButton>
        </div>
      ) : (
        <form action={iniciarCompra} className="mt-8">
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="idioma" value={idioma} />
          <fieldset>
            <legend className="text-2xl font-medium">{t.elegirMetodo}</legend>
            <div className="mt-4 space-y-3">
              {metodos.map(({ id: m, precio }, i) => (
                <label
                  key={m}
                  className="flex cursor-pointer gap-4 rounded-lg border-2 border-crema bg-white px-4 py-4 has-checked:border-chocolate"
                >
                  <input type="radio" name="metodo" value={m} defaultChecked={i === 0} className="mt-1.5 size-5 accent-chocolate" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4 text-xl">
                      <span className="font-medium">{t[m]}</span>
                      <span className="tabular-nums">{precio}</span>
                    </span>
                    <span className="mt-1 block text-chocolate-suave">{t[`${m}Ayuda`]}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="mt-6 flex cursor-pointer gap-4 rounded-lg bg-rubor px-4 py-4">
            <input type="checkbox" name="acepto" value="si" required className="mt-1 size-6 shrink-0 accent-chocolate" />
            <span>
              {t.acepto}{" "}
              <Link href={`/${idioma}/terminos`} target="_blank" className="underline decoration-rosa decoration-2 underline-offset-4">
                {t.aceptoLink}
              </Link>
              {". "}
              {t.aceptoDevolucion}
            </span>
          </label>
          <button
            type="submit"
            className="mt-6 min-h-12 w-full rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave sm:w-auto"
          >
            {t.continuar}
          </button>
        </form>
      )}

      <p className="mt-10 text-chocolate-suave">
        {usd ? t.dudas : t.desdeAfuera}{" "}
        <a
          href={enlaceWhatsApp(whatsapp, `${dic.whatsapp.mensaje} ${titulo}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-rosa decoration-2 underline-offset-4"
        >
          WhatsApp
        </a>
      </p>
    </main>
  );
}

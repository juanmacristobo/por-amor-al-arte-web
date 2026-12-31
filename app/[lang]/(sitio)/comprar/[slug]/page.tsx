import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { productos, textosProducto } from "@/db/esquema";
import { accesoA } from "@/lib/acceso";
import { leerAjustes } from "@/lib/ajustes";
import { usuarioActual } from "@/lib/admin";
import { compraPendiente, compraPorClave, leerClave, urlCompraSinCuenta, urlProducto } from "@/lib/compras";
import { enlaceWhatsApp } from "@/lib/config";
import { getDB } from "@/lib/db";
import { formatearPrecio } from "@/lib/formato";
import { getDiccionario, idiomaActual } from "../../../diccionarios";
import { CabeceraPagina, Volver, campo, enlace } from "../../../componentes/PaginaInterna";
import { botonPrincipal } from "../../../componentes/PantallaAviso";
import { BotonEntrar } from "../../../componentes/Sesion";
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

  const { cambiar, clave: pedida, error } = await searchParams;
  // Llega con la clave cuando quiere corregir el email o la forma de pago de una compra sin cuenta.
  const anterior = await compraPorClave(leerClave(pedida), idioma);
  if (anterior && (anterior.productoId !== producto.id || anterior.estado !== "pendiente" || anterior.avisoPagoEn)) {
    redirect(urlCompraSinCuenta(anterior.clave!, idioma));
  }

  const usuario = await usuarioActual();
  if (usuario && !anterior) {
    const acceso = await accesoA(producto);
    if (acceso.puede) redirect(urlVolver);
    const pendiente = await compraPendiente(usuario.id, producto.id);
    // "Cambiar la forma de pago" vuelve acá, pero solo si todavía no pagó.
    const cambia = cambiar === "1" && !pendiente?.avisoPagoEn;
    if (pendiente && !cambia) redirect(`/${idioma}/compras/${pendiente.id}`);
  }
  const conCuenta = usuario !== null && !anterior;
  const { whatsapp, paypal } = await leerAjustes();
  const ars = formatearPrecio(producto.precioArsCentavos / 100, "ARS", idioma);
  const usd = producto.precioUsdCentavos && paypal ? formatearPrecio(producto.precioUsdCentavos / 100, "USD", idioma) : null;
  const metodos = [
    { id: "transferencia", precio: ars },
    { id: "efectivo", precio: ars },
    ...(usd ? [{ id: "paypal", precio: usd } as const] : []),
  ] as const;

  return (
    <main className="space-y-1.5 bg-white pb-1.5">
      <Volver href={urlVolver}>{titulo}</Volver>
      <CabeceraPagina titulo={t.titulo}>
        <p className="mt-3 text-2xl text-balance">
          {titulo}: {ars}
          {usd && <span className="text-musgo-suave"> / {usd}</span>}
        </p>
      </CabeceraPagina>
      <div className="bg-hilo px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-xl">
          {!usuario && !anterior && (
            <div className="bg-rubor px-5 py-5">
              <h2 className="text-2xl font-medium">{t.conCuenta}</h2>
              <p className="mt-1">{producto.tipo === "patron" ? t.conCuentaTexto : t.entrarParaComprar}</p>
              <BotonEntrar volverA={`/${idioma}/comprar/${slug}`} className={`mt-4 ${botonPrincipal}`}>
                {t.entrar}
              </BotonEntrar>
            </div>
          )}
          {(conCuenta || producto.tipo === "patron") && (
            <form action={iniciarCompra}>
              <input type="hidden" name="slug" value={slug} />
              <input type="hidden" name="idioma" value={idioma} />
              {!conCuenta && (
                <div className="mb-8">
                  {anterior ? (
                    <input type="hidden" name="clave" value={anterior.clave!} />
                  ) : (
                    <h2 className="mt-10 text-2xl font-medium">{t.sinCuenta}</h2>
                  )}
                  <p id="ayuda-email" className="mt-1">
                    {t.sinCuentaTexto}
                  </p>
                  <label htmlFor="email" className="mt-4 block text-xl font-medium">
                    {t.email}
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    defaultValue={anterior?.email}
                    aria-describedby="ayuda-email"
                    className={campo}
                  />
                  {(error === "email" || error === "tope") && (
                    <p role="alert" className="mt-2 font-medium text-red-800">
                      {error === "email" ? t.errorEmail : t.errorTope}
                    </p>
                  )}
                  {/* Trampa para robots: las personas no ven este campo. */}
                  <div className="absolute -left-[9999px]" aria-hidden="true">
                    <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" />
                  </div>
                </div>
              )}
              <fieldset>
                <legend className="text-2xl font-medium">{t.elegirMetodo}</legend>
                <div className="mt-4 space-y-3">
                  {metodos.map(({ id: m, precio }, i) => (
                    <label
                      key={m}
                      className="flex cursor-pointer gap-4 rounded-md border-2 border-arena bg-white px-4 py-4 has-checked:border-oliva-hondo"
                    >
                      <input type="radio" name="metodo" value={m} defaultChecked={anterior ? anterior.metodo === m : i === 0} className="mt-1.5 size-5 shrink-0 accent-oliva-hondo" />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-4 text-xl">
                          <span className="font-medium">{t[m]}</span>
                          <span className="tabular-nums">{precio}</span>
                        </span>
                        <span className="mt-1 block text-musgo-suave">{t[`${m}Ayuda`]}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="mt-6 flex cursor-pointer gap-4 bg-rubor px-4 py-4">
                <input type="checkbox" name="acepto" value="si" required className="mt-1 size-6 shrink-0 accent-oliva-hondo" />
                <span>
                  {t.acepto}{" "}
                  <Link href={`/${idioma}/terminos`} target="_blank" className={enlace}>
                    {t.aceptoLink}
                  </Link>
                  {". "}
                  {t.aceptoDevolucion}
                </span>
              </label>
              <button type="submit" className={`mt-6 w-full justify-center sm:w-auto ${botonPrincipal}`}>
                {t.continuar}
              </button>
            </form>
          )}

          <p className="mt-8 text-musgo-suave">
            {usd ? t.dudas : t.desdeAfuera}{" "}
            <a
              href={enlaceWhatsApp(whatsapp, `${dic.whatsapp.mensaje} ${titulo}`)}
              target="_blank"
              rel="noopener noreferrer"
              className={`py-2.5 ${enlace}`}
            >
              WhatsApp
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}

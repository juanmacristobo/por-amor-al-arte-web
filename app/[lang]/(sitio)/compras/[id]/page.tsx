import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SignInButton } from "@clerk/nextjs";
import { esAdmin, usuarioActual } from "@/lib/admin";
import { leerAjustes } from "@/lib/ajustes";
import { leerCompra, urlProducto } from "@/lib/compras";
import { enlaceWhatsApp } from "@/lib/config";
import { completar, formatearPrecio } from "@/lib/formato";
import { enlacePaypal } from "@/lib/paypal";
import { getDiccionario, idiomaActual } from "../../../diccionarios";
import { CopiarTexto } from "../../../componentes/CopiarTexto";
import { PantallaAviso, botonPrincipal } from "../../../componentes/PantallaAviso";
import { avisarPago } from "../acciones";
import { AvisoAntesDeAbrir } from "./AvisoAntesDeAbrir";

export const metadata: Metadata = { robots: { index: false } };

const ESTILO_ESTADO = {
  pendiente: "bg-crema",
  aprobada: "bg-menta/60",
  rechazada: "bg-rosa-suave",
  reembolsada: "bg-crema",
} as const;

export default async function DetalleCompra({ params }: PageProps<"/[lang]/compras/[id]">) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const t = dic.compra;
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const usuario = await usuarioActual();
  // Sin sesión se pide entrar sea cual sea el número, sin decir si esa compra existe.
  if (!usuario) {
    return (
      <PantallaAviso titulo={dic.errores.sinSesion.titulo} texto={dic.errores.sinSesion.texto}>
        <SignInButton mode="modal" forceRedirectUrl={`/${idioma}/compras/${id}`}>
          <button className={botonPrincipal}>{t.entrar}</button>
        </SignInButton>
      </PantallaAviso>
    );
  }
  const compra = await leerCompra(id, idioma);
  // Cada clienta ve solo sus compras (la admin puede ver todas).
  if (!compra || (compra.usuarioId !== usuario.id && !(await esAdmin()))) notFound();

  const ajustes = await leerAjustes();
  const enlace = enlacePaypal(ajustes.paypal, compra.montoCentavos);
  const numero = completar(t.numero, { n: String(compra.id) });
  const mensaje = completar(t.mensajeWhatsApp, { n: String(compra.id), titulo: compra.titulo });
  const urlVer = urlProducto(compra.tipo, compra.slug, idioma);
  const datosTransferencia = [
    { etiqueta: t.alias, valor: ajustes.alias },
    { etiqueta: t.titular, valor: ajustes.titular, sinCopiar: true },
    { etiqueta: t.cbu, valor: ajustes.cbu },
  ].filter((d) => d.valor);
  const botonWhatsApp = (
    <a
      href={enlaceWhatsApp(ajustes.whatsapp, mensaje)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-12 items-center rounded-full border-2 border-chocolate px-6 text-lg font-medium hover:bg-chocolate hover:text-hilo"
    >
      {t.mandarComprobante}
    </a>
  );

  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14 lg:py-6">
      <Link
        href={`/${idioma}/compras`}
        className="inline-flex min-h-11 items-center underline decoration-rosa decoration-2 underline-offset-4"
      >
        {t.misCompras}
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 lg:mt-2">
        <h1 className="text-4xl font-medium">{numero}</h1>
        <span className={`inline-block rounded-full px-3 py-1 font-medium ${ESTILO_ESTADO[compra.estado]}`}>
          {t.estados[compra.estado]}
        </span>
      </div>

      <dl className="mt-6 divide-y divide-dashed divide-chocolate/30 border-y border-dashed border-chocolate/30">
        <div className="grid grid-cols-[6rem_1fr] gap-4 py-3">
          <dt className="text-chocolate-suave">{t.producto}</dt>
          <dd>{compra.titulo}</dd>
        </div>
        <div className="grid grid-cols-[6rem_1fr] gap-4 py-3">
          <dt className="text-chocolate-suave">{t.monto}</dt>
          <dd className="text-2xl">{formatearPrecio(compra.montoCentavos / 100, compra.moneda, idioma)}</dd>
        </div>
      </dl>

      {compra.estado === "aprobada" && (
        <div className="mt-8">
          <p>{t.listoTexto}</p>
          {!compra.vistoEn && !compra.descargadoEn && (
            <AvisoAntesDeAbrir compraId={compra.id}>
              <p className="mt-3 rounded-lg bg-rubor px-4 py-3">
                {t.antesDeAbrir}{" "}
                <Link href={`/${idioma}/arrepentimiento?compra=${compra.id}`} className="underline decoration-rosa decoration-2 underline-offset-4">
                  {t.arrepentirme}
                </Link>
              </p>
            </AvisoAntesDeAbrir>
          )}
          <Link
            href={urlVer}
            className="mt-4 inline-flex min-h-12 items-center rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave"
          >
            {compra.tipo === "curso" ? t.verCurso : t.verlo}
          </Link>
        </div>
      )}

      {compra.estado === "rechazada" && (
        <div className="mt-8 space-y-4">
          <p>{t.rechazadaTexto}</p>
          {botonWhatsApp}
        </div>
      )}

      {compra.estado === "pendiente" && (
        <div className="mt-8 space-y-8">
          {compra.metodo === "paypal" ? (
            <section aria-labelledby="t-pagar">
              <h2 id="t-pagar" className="text-2xl font-medium">
                {t.paypal}
              </h2>
              {enlace ? (
                <>
                  {!compra.avisoPagoEn && <p className="mt-2">{t.pasosPaypal}</p>}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                      href={enlace}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-12 items-center rounded-full border-2 border-chocolate px-6 text-lg font-medium ${
                        compra.avisoPagoEn ? "hover:bg-rubor" : "bg-chocolate text-hilo hover:bg-chocolate-suave"
                      }`}
                    >
                      {completar(t.abrirPaypal, { monto: formatearPrecio(compra.montoCentavos / 100, compra.moneda, idioma) })}
                    </a>
                    <CopiarTexto texto={enlace} etiqueta={t.copiarLink} copiado={t.copiado} />
                  </div>
                </>
              ) : (
                <p className="mt-2 rounded-lg bg-rubor px-4 py-3">{t.sinDatos}</p>
              )}
            </section>
          ) : compra.metodo === "transferencia" ? (
            <section aria-labelledby="t-pagar">
              <h2 id="t-pagar" className="text-2xl font-medium">
                {t.transferencia}
              </h2>
              {datosTransferencia.length > 0 ? (
                <>
                  <p className="mt-2">{t.pasosTransferencia}</p>
                  <ul className="mt-4 space-y-3">
                    {datosTransferencia.map((d) => (
                      <li
                        key={d.etiqueta}
                        className="flex items-center justify-between gap-3 rounded-lg border-2 border-crema bg-white px-4 py-3"
                      >
                        <span className="min-w-0">
                          <span className="block text-chocolate-suave">{d.etiqueta}</span>
                          <span className="block text-xl break-all select-all">{d.valor}</span>
                        </span>
                        {!d.sinCopiar && <CopiarTexto texto={d.valor} etiqueta={t.copiar} copiado={t.copiado} />}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-2 rounded-lg bg-rubor px-4 py-3">{t.sinDatos}</p>
              )}
            </section>
          ) : (
            <section aria-labelledby="t-pagar">
              <h2 id="t-pagar" className="text-2xl font-medium">
                {t.efectivo}
              </h2>
              <p className="mt-2">{t.pasosEfectivo}</p>
            </section>
          )}

          {compra.avisoPagoEn ? (
            <p className="rounded-lg bg-menta/40 px-4 py-3">{t.avisado}</p>
          ) : (
            <form action={avisarPago} className="rounded-lg bg-rubor px-4 py-5 sm:px-5">
              <input type="hidden" name="id" value={compra.id} />
              <h2 className="text-xl font-medium">{t.avisar}</h2>
              <label htmlFor="nota" className="mt-3 block">
                {t.notaEtiqueta}
              </label>
              <p id="ayuda-nota" className="text-chocolate-suave">
                {compra.metodo === "paypal" ? t.avisarAyudaPaypal : t.avisarAyuda}
              </p>
              <input
                id="nota"
                name="nota"
                maxLength={300}
                aria-describedby="ayuda-nota"
                className="mt-2 min-h-12 w-full rounded-lg border-2 border-chocolate/40 bg-white px-4 text-base focus:border-chocolate"
              />
              <button
                type="submit"
                className="mt-4 min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave"
              >
                {t.avisar}
              </button>
            </form>
          )}

          {botonWhatsApp}

          {!compra.avisoPagoEn && (
            <p>
              <Link
                href={`/${idioma}/comprar/${compra.slug}?cambiar=1`}
                className="inline-flex min-h-11 items-center underline decoration-rosa decoration-2 underline-offset-4"
              >
                {t.cambiarMetodo}
              </Link>
            </p>
          )}
        </div>
      )}
    </main>
  );
}

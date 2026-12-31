import Link from "next/link";
import { leerAjustes } from "@/lib/ajustes";
import { urlProducto, type CompraConProducto } from "@/lib/compras";
import { enlaceWhatsApp } from "@/lib/config";
import { completar, formatearPrecio } from "@/lib/formato";
import { enlacePaypal } from "@/lib/paypal";
import { getDiccionario, idiomaActual } from "../../diccionarios";
import { CopiarTexto } from "../../componentes/CopiarTexto";
import { CabeceraPagina, Volver, enlace as estiloEnlace, enlaceSuelto } from "../../componentes/PaginaInterna";
import { botonPrincipal, botonSecundario } from "../../componentes/PantallaAviso";
import { avisarPago } from "./acciones";
import { AvisoAntesDeAbrir } from "./[id]/AvisoAntesDeAbrir";

const ESTILO_ESTADO = {
  pendiente: "bg-arena",
  aprobada: "bg-salvia",
  rechazada: "bg-rosa",
  reembolsada: "bg-hilo",
} as const;

/**
 * El estado de una compra y qué hacer ahora. La muestran "Mis compras" y el link de las compras
 * sin cuenta: cada página verifica antes que quien mira sea quien compró.
 */
export async function DetalleCompra({ compra }: { compra: CompraConProducto }) {
  const idioma = await idiomaActual();
  const t = (await getDiccionario()).compra;
  const { clave } = compra;
  const ajustes = await leerAjustes();
  const enlace = enlacePaypal(ajustes.paypal, compra.montoCentavos);
  const numero = completar(t.numero, { n: String(compra.id) });
  const mensaje = completar(t.mensajeWhatsApp, { n: String(compra.id), titulo: compra.titulo });
  const urlVer = urlProducto(compra.tipo, compra.slug, idioma) + (clave ? `?clave=${clave}` : "");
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
      className={`text-center ${botonSecundario}`}
    >
      {t.mandarComprobante}
    </a>
  );

  return (
    <main className="space-y-1.5 bg-white pb-1.5">
      {clave ? <Volver href={`/${idioma}/patrones`}>{t.verPatrones}</Volver> : <Volver href={`/${idioma}/compras`}>{t.misCompras}</Volver>}
      <CabeceraPagina titulo={numero}>
        <p className={`mt-3 inline-block rounded-full px-4 py-1 font-medium ${ESTILO_ESTADO[compra.estado]}`}>
          {t.estados[compra.estado]}
        </p>
      </CabeceraPagina>
      <div className="bg-hilo px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-xl">
          <dl className="divide-y divide-arena border-y border-arena">
            <div className="grid grid-cols-[6rem_1fr] gap-4 py-3">
              <dt className="text-musgo-suave">{t.producto}</dt>
              <dd>{compra.titulo}</dd>
            </div>
            <div className="grid grid-cols-[6rem_1fr] gap-4 py-3">
              <dt className="text-musgo-suave">{t.monto}</dt>
              <dd className="text-2xl">{formatearPrecio(compra.montoCentavos / 100, compra.moneda, idioma)}</dd>
            </div>
            {clave && (
              <div className="grid grid-cols-[6rem_1fr] gap-4 py-3">
                <dt className="text-musgo-suave">{t.email}</dt>
                <dd className="break-all">{compra.email}</dd>
              </div>
            )}
          </dl>

          {clave && compra.estado === "pendiente" && <p className="mt-4">{t.sinCuentaPendiente}</p>}

          {compra.estado === "aprobada" && (
            <div className="mt-8">
              <p>{t.listoTexto}</p>
              {!compra.vistoEn && !compra.descargadoEn && (
                <AvisoAntesDeAbrir compraId={compra.id}>
                  <p className="mt-3 bg-rubor px-5 py-4">
                    {t.antesDeAbrir}{" "}
                    <Link href={`/${idioma}/arrepentimiento?${clave ? `clave=${clave}` : `compra=${compra.id}`}`} className={`py-2.5 ${estiloEnlace}`}>
                      {t.arrepentirme}
                    </Link>
                  </p>
                </AvisoAntesDeAbrir>
              )}
              <Link href={urlVer} className={`mt-5 ${botonPrincipal}`}>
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
                          className={compra.avisoPagoEn ? botonSecundario : botonPrincipal}
                        >
                          {completar(t.abrirPaypal, { monto: formatearPrecio(compra.montoCentavos / 100, compra.moneda, idioma) })}
                        </a>
                        <CopiarTexto texto={enlace} etiqueta={t.copiarLink} copiado={t.copiado} />
                      </div>
                    </>
                  ) : (
                    <p className="mt-2 bg-rubor px-5 py-4">{t.sinDatos}</p>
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
                      <ul className="mt-4 divide-y divide-arena border-2 border-arena bg-white">
                        {datosTransferencia.map((d) => (
                          <li
                            key={d.etiqueta}
                            className="flex items-center justify-between gap-3 px-4 py-3"
                          >
                            <span className="min-w-0">
                              <span className="block text-musgo-suave">{d.etiqueta}</span>
                              {/* Cifras de altura pareja: con las antiguas, los ceros del CBU parecen letras "o". */}
                              <span className="block text-xl break-all select-all [font-feature-settings:'kern','lnum','tnum']">{d.valor}</span>
                            </span>
                            {!d.sinCopiar && <CopiarTexto texto={d.valor} etiqueta={t.copiar} copiado={t.copiado} />}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="mt-2 bg-rubor px-5 py-4">{t.sinDatos}</p>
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
                <p className="bg-salvia px-5 py-4">{t.avisado}</p>
              ) : (
                <form action={avisarPago} className="bg-rubor px-5 py-5">
                  <input type="hidden" name="id" value={compra.id} />
                  {clave && <input type="hidden" name="clave" value={clave} />}
                  <h2 className="text-xl font-medium">{t.avisar}</h2>
                  <label htmlFor="nota" className="mt-3 block">
                    {t.notaEtiqueta}
                  </label>
                  <p id="ayuda-nota" className="text-musgo-suave">
                    {compra.metodo === "paypal" ? t.avisarAyudaPaypal : t.avisarAyuda}
                  </p>
                  <input
                    id="nota"
                    name="nota"
                    maxLength={300}
                    aria-describedby="ayuda-nota"
                    className="mt-2 min-h-12 w-full rounded-md border-2 border-oliva bg-white px-4 text-base focus:border-musgo"
                  />
                  <button type="submit" className={`mt-4 ${botonPrincipal}`}>
                    {t.avisar}
                  </button>
                </form>
              )}

              {botonWhatsApp}

              {!compra.avisoPagoEn && (
                <p>
                  <Link
                    href={`/${idioma}/comprar/${compra.slug}?cambiar=1${clave ? `&clave=${clave}` : ""}`}
                    className={enlaceSuelto}
                  >
                    {clave ? t.cambiarSinCuenta : t.cambiarMetodo}
                  </Link>
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

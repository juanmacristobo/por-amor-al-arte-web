import Link from "next/link";
import { asegurarAdmin } from "@/lib/admin";
import { arrepentimientosPendientes } from "@/lib/arrepentimientos";
import { comprasPanel, comprasPorMandar, formatearFecha, type CompraConProducto } from "@/lib/compras";
import { idiomaActual } from "../../diccionarios";
import { enlaceSuelto } from "../../componentes/PaginaInterna";
import { BotonConfirmar } from "../BotonConfirmar";
import { CabeceraPanel } from "../CabeceraPanel";
import { FranjaEstado } from "../FranjaEstado";
import { ayuda, botonPrincipal, botonSecundario, campo, contenido, titulo2, vacio } from "../estilos";
import { Arrepentimientos } from "./Arrepentimientos";
import { MandarPorEmail } from "./MandarPorEmail";
import { ResumenCompra } from "./ResumenCompra";
import { confirmarPago, devolverAcceso, marcarEnviada, marcarReembolsada, rechazarPago } from "./acciones";

// Cada estado tiene su color, y siempre va con la palabra: no hay que adivinar por el color.
const ESTADO = {
  pendiente: { texto: "Por confirmar", acceso: "Sin acceso todavía", fondo: "bg-amber-100", franja: "bg-amber-300 text-musgo" },
  aprobada: { texto: "Confirmado", acceso: "Tiene acceso", fondo: "bg-green-100", franja: "bg-green-700 text-white" },
  reembolsada: { texto: "Reembolsado", acceso: "Ya no tiene acceso", fondo: "bg-violet-100", franja: "bg-violet-700 text-white" },
  rechazada: { texto: "Rechazado", acceso: "Sin acceso", fondo: "bg-red-100", franja: "bg-red-700 text-white" },
} as const;

export default async function PaginaPagos({ searchParams }: PageProps<"/[lang]/admin/pagos">) {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const pedido = (await searchParams).buscar;
  const buscar = (typeof pedido === "string" ? pedido : "").trim().slice(0, 120);
  const { pendientes, resueltas } = await comprasPanel(buscar);
  const [pedidos, porMandar] = await Promise.all([arrepentimientosPendientes(), comprasPorMandar()]);
  const url = `/${idioma}/admin/pagos`;

  return (
    <>
      <CabeceraPanel titulo="Pagos" seccion="pagos">
        <p className="mt-2 text-pretty">
          Cuando te llegue la plata, tocá «Confirmar pago» y la clienta recibe el acceso al instante. Si compró sin cuenta, después le mandás el link por email.
        </p>
      </CabeceraPanel>

      <div className={`${contenido} space-y-10`}>
        <Arrepentimientos pedidos={pedidos} url={url} />

        {porMandar.length > 0 && (
          <div id="mandar" className="scroll-mt-24">
            <h2 className={titulo2}>Falta mandar por email</h2>
            <p className="mt-1 text-musgo-suave">
              Compraron sin cuenta. Tocá «Mandar por email», enviá el mensaje que se abre y después tocá «Ya se lo mandé».
            </p>
            <ul className="mt-3 space-y-3">
              {porMandar.map((c) => (
                <li key={c.id} className="bg-sky-100">
                  <FranjaEstado texto="Falta mandarlo" detalle="Pago confirmado" className="bg-sky-700 text-white" />
                  <div className="px-4 pt-3 pb-4 sm:px-5">
                    <ResumenCompra compra={c} />
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <MandarPorEmail compra={c} />
                      <form action={marcarEnviada}>
                        <input type="hidden" name="id" value={c.id} />
                        <BotonConfirmar borde peligro={false} pregunta={`¿Ya le mandaste el email a ${c.email}? La compra n.º ${c.id} sale de esta lista.`}>
                          Ya se lo mandé
                        </BotonConfirmar>
                      </form>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <h2 id="pendientes" className={`scroll-mt-24 ${titulo2}`}>
            Esperando tu confirmación
          </h2>
          {pendientes.length === 0 ? (
            <p className={`mt-3 ${vacio}`}>No hay pagos por confirmar.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {pendientes.map((c) => (
                <Tarjeta key={c.id} compra={c}>
                  <p className={c.avisoPagoEn ? "font-medium break-words" : ""}>
                    {c.avisoPagoEn
                      ? `Avisó que pagó el ${formatearFecha(c.avisoPagoEn)}${c.notaClienta ? `: «${c.notaClienta}»` : "."}`
                      : "Todavía no avisó que pagó."}
                  </p>
                  <p className={ayuda}>
                    {c.metodo === "efectivo"
                      ? "Confirmala cuando te haya pagado."
                      : `Antes de confirmar, fijate que la plata haya llegado a tu ${c.metodo === "paypal" ? "PayPal" : "cuenta"}.`}
                    {c.metodo === "paypal" && " Te va a quedar un poco menos, por la comisión."}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <form action={confirmarPago}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="idioma" value={idioma} />
                      <button type="submit" className={botonPrincipal}>
                        Confirmar pago
                      </button>
                    </form>
                    <form action={rechazarPago}>
                      <input type="hidden" name="id" value={c.id} />
                      <BotonConfirmar pregunta={`¿Rechazar la compra n.º ${c.id} de ${c.email}? La clienta no va a tener acceso.`}>
                        Rechazar
                      </BotonConfirmar>
                    </form>
                  </div>
                </Tarjeta>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 id="historial" className={`scroll-mt-24 ${titulo2}`}>
            Historial
          </h2>
          <p className="mt-1 text-musgo-suave">
            ¿Devolviste la plata? Buscá la compra y tocá «Marcar como reembolsado» para quitarle el acceso.
          </p>
          <form action={url} className="mt-3 flex max-w-xl flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1">
              <label htmlFor="buscar" className="block font-medium">
                Email o número de compra
              </label>
              <input
                id="buscar"
                name="buscar"
                type="search"
                autoCapitalize="none"
                autoCorrect="off"
                defaultValue={buscar}
                className={campo}
              />
            </div>
            <button type="submit" className={botonSecundario}>
              Buscar
            </button>
            {buscar && (
              <Link href={url} className={enlaceSuelto}>
                Ver todas
              </Link>
            )}
          </form>

          {resueltas.length === 0 ? (
            <p className="mt-4 text-musgo-suave">
              {buscar ? `No encontré compras resueltas de «${buscar}».` : "Todavía no hay pagos confirmados ni rechazados."}
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {resueltas.map((c) => (
                <Tarjeta key={c.id} compra={c}>
                  {c.estado !== "rechazada" && (
                    <p className={ayuda}>
                      {c.aprobadaEn && `Confirmaste el pago el ${formatearFecha(c.aprobadaEn)}. `}
                      {c.enviadoEn && `Le mandaste el link el ${formatearFecha(c.enviadoEn)}. `}
                      {uso(c)}
                    </p>
                  )}
                  {c.estado === "aprobada" && c.enviadoEn && (
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <MandarPorEmail compra={c} otraVez />
                    </div>
                  )}
                  {c.estado === "aprobada" && (
                    <form action={marcarReembolsada} className="pt-2">
                      <input type="hidden" name="id" value={c.id} />
                      <BotonConfirmar
                        borde
                        pregunta={`¿Marcar como reembolsada la compra n.º ${c.id} de ${c.email}?\n\nVa a perder el acceso a «${c.titulo}». Esto no devuelve la plata: eso lo hacés vos ${DESDE[c.metodo]}.`}
                      >
                        Marcar como reembolsado
                      </BotonConfirmar>
                    </form>
                  )}
                  {c.estado === "reembolsada" && (
                    <form action={devolverAcceso} className="pt-2">
                      <input type="hidden" name="id" value={c.id} />
                      <BotonConfirmar borde peligro={false} pregunta={`¿Volver a darle acceso a ${c.email} a «${c.titulo}»?`}>
                        Fue un error, devolver el acceso
                      </BotonConfirmar>
                    </form>
                  )}
                  {c.estado === "rechazada" && (
                    <form action={confirmarPago} className="pt-2">
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="idioma" value={idioma} />
                      <BotonConfirmar borde peligro={false} pregunta={`¿Confirmar igual el pago de la compra n.º ${c.id}?`}>
                        Confirmar igual
                      </BotonConfirmar>
                    </form>
                  )}
                </Tarjeta>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

const DESDE = { transferencia: "desde tu cuenta", efectivo: "en efectivo", paypal: "desde tu PayPal", gratis: "" } as const;

// Lo que sirve como prueba de entrega si la clienta reclama el pago.
function uso({ vistoEn, descargadoEn }: CompraConProducto) {
  if (!vistoEn && !descargadoEn) return "Sin registro de que lo haya abierto.";
  return [vistoEn && `Lo abrió por primera vez el ${formatearFecha(vistoEn)}.`, descargadoEn && `Lo descargó el ${formatearFecha(descargadoEn)}.`]
    .filter(Boolean)
    .join(" ");
}

function Tarjeta({ compra: c, children }: { compra: CompraConProducto; children: React.ReactNode }) {
  const e = ESTADO[c.estado];
  return (
    <li id={`compra-${c.id}`} className={`scroll-mt-24 ${e.fondo}`}>
      <FranjaEstado texto={e.texto} detalle={e.acceso} className={e.franja} />
      <div className="px-4 pt-3 pb-4 sm:px-5">
        <ResumenCompra compra={c} />
        <div className="mt-3 space-y-1">{children}</div>
      </div>
    </li>
  );
}

import Link from "next/link";
import { asegurarAdmin } from "@/lib/admin";
import { arrepentimientosPendientes } from "@/lib/arrepentimientos";
import { comprasPanel, formatearFecha, type CompraConProducto } from "@/lib/compras";
import { formatearPrecio } from "@/lib/formato";
import { idiomaActual } from "../../diccionarios";
import { BotonConfirmar } from "../BotonConfirmar";
import { Arrepentimientos } from "./Arrepentimientos";
import { confirmarPago, devolverAcceso, marcarReembolsada, rechazarPago } from "./acciones";

const METODO = { transferencia: "Transferencia", efectivo: "Efectivo", paypal: "PayPal", gratis: "Gratis" } as const;

// Cada estado tiene su color, y siempre va con la palabra: no hay que adivinar por el color.
const ESTADO = {
  pendiente: { texto: "Por confirmar", acceso: "Sin acceso todavía", tarjeta: "border-amber-400 bg-amber-50", etiqueta: "bg-amber-300 text-chocolate" },
  aprobada: { texto: "Confirmado", acceso: "Tiene acceso", tarjeta: "border-green-600 bg-green-50", etiqueta: "bg-green-700 text-white" },
  reembolsada: { texto: "Reembolsado", acceso: "Ya no tiene acceso", tarjeta: "border-violet-500 bg-violet-50", etiqueta: "bg-violet-700 text-white" },
  rechazada: { texto: "Rechazado", acceso: "Sin acceso", tarjeta: "border-red-500 bg-red-50", etiqueta: "bg-red-700 text-white" },
} as const;

const botonPrincipal = "min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave";

export default async function PaginaPagos({ searchParams }: PageProps<"/[lang]/admin/pagos">) {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const pedido = (await searchParams).buscar;
  const buscar = (typeof pedido === "string" ? pedido : "").trim().slice(0, 120);
  const { pendientes, resueltas } = await comprasPanel(buscar);
  const pedidos = await arrepentimientosPendientes();
  const url = `/${idioma}/admin/pagos`;

  return (
    <section className="space-y-10">
      <div>
        <h1 className="text-3xl font-semibold">Pagos</h1>
        <p className="mt-3 max-w-prose">
          Cuando te llegue la plata de una compra, tocá «Confirmar pago» y la clienta va a tener acceso a lo que
          compró al instante. Si no llegó, «Rechazar».
        </p>
      </div>

      <Arrepentimientos pedidos={pedidos} url={url} />

      <div>
        <h2 className="text-2xl font-semibold">Esperando tu confirmación</h2>
        {pendientes.length === 0 ? (
          <p className="mt-4 rounded-lg bg-rubor px-5 py-4">No hay pagos por confirmar.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {pendientes.map((c) => (
              <Tarjeta key={c.id} compra={c}>
                <p className={c.avisoPagoEn ? "font-medium" : "text-chocolate-suave"}>
                  {c.avisoPagoEn
                    ? `Avisó que pagó el ${formatearFecha(c.avisoPagoEn)}${c.notaClienta ? `: «${c.notaClienta}»` : "."}`
                    : "Todavía no avisó que pagó."}
                </p>
                <p className="text-chocolate-suave">
                  {c.metodo === "efectivo"
                    ? `Confirmala cuando te haya pagado ${monto(c)}.`
                    : `Antes de confirmar, fijate en tu ${c.metodo === "paypal" ? "PayPal" : "cuenta"} que hayan llegado ${monto(c)}.`}
                  {c.metodo === "paypal" && " PayPal descuenta su comisión, así que te va a quedar un poco menos."}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <form action={confirmarPago}>
                    <input type="hidden" name="id" value={c.id} />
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
        <h2 id="historial" className="scroll-mt-24 text-2xl font-semibold">
          Historial
        </h2>
        <p className="mt-2 max-w-prose">
          ¿Devolviste la plata de una compra? Buscala y tocá «Marcar como reembolsado» para quitarle el acceso.
        </p>
        <form action={url} className="mt-4 flex max-w-xl flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-64">
            <label htmlFor="buscar" className="block font-medium">
              Buscar por email o número de compra
            </label>
            <input
              id="buscar"
              name="buscar"
              type="search"
              autoCapitalize="none"
              autoCorrect="off"
              defaultValue={buscar}
              className="mt-2 min-h-12 w-full rounded-lg border-2 border-chocolate/40 bg-white px-4 text-base focus:border-chocolate"
            />
          </div>
          <button type="submit" className="min-h-12 rounded-full border-2 border-chocolate px-6 text-lg font-medium hover:bg-rubor">
            Buscar
          </button>
          {buscar && (
            <Link href={url} className="inline-flex min-h-12 items-center underline underline-offset-4">
              Ver todas
            </Link>
          )}
        </form>

        {resueltas.length === 0 ? (
          <p className="mt-4 text-chocolate-suave">
            {buscar ? `No encontré compras resueltas de «${buscar}».` : "Todavía no hay pagos confirmados ni rechazados."}
          </p>
        ) : (
          <ul className="mt-5 space-y-4">
            {resueltas.map((c) => (
              <Tarjeta key={c.id} compra={c}>
                {c.estado !== "rechazada" && (
                  <p className="text-chocolate-suave">
                    {c.aprobadaEn && `Confirmaste el pago el ${formatearFecha(c.aprobadaEn)}. `}
                    {uso(c)}
                  </p>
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
    </section>
  );
}

const DESDE = { transferencia: "desde tu cuenta", efectivo: "en efectivo", paypal: "desde tu PayPal", gratis: "" } as const;

const monto = (c: CompraConProducto) => formatearPrecio(c.montoCentavos / 100, c.moneda, "es");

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
    <li className={`rounded-lg border-2 px-4 py-4 sm:px-5 ${e.tarjeta}`}>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className={`rounded-full px-4 py-1 text-lg font-semibold ${e.etiqueta}`}>{e.texto}</span>
        <span className="font-medium">{e.acceso}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <p className="text-lg font-semibold">{c.titulo || "Producto borrado"}</p>
          <p className="break-all">{c.email}</p>
          <p className="text-chocolate-suave">
            Compra n.º {c.id}, {METODO[c.metodo]}, {formatearFecha(c.creadoEn)}
          </p>
        </div>
        <p className="text-2xl font-semibold tabular-nums">{monto(c)}</p>
      </div>
      <div className="mt-3 space-y-1">{children}</div>
    </li>
  );
}

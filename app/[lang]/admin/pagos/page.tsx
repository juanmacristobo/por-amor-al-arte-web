import { asegurarAdmin } from "@/lib/admin";
import { comprasPanel, formatearFecha, type CompraConProducto } from "@/lib/compras";
import { formatearPrecio } from "@/lib/formato";
import { BotonConfirmar } from "../BotonConfirmar";
import { confirmarPago, rechazarPago } from "./acciones";

const METODO = { transferencia: "Transferencia", efectivo: "Efectivo", paypal: "PayPal", gratis: "Gratis" } as const;
const ESTADO = { pendiente: "Pendiente", aprobada: "Confirmado", rechazada: "Rechazado", reembolsada: "Reembolsado" } as const;

export default async function PaginaPagos() {
  await asegurarAdmin();
  const { pendientes, resueltas } = await comprasPanel();

  return (
    <section className="space-y-10">
      <div>
        <h1 className="text-3xl font-semibold">Pagos</h1>
        <p className="mt-3 max-w-prose">
          Cuando te llegue la plata de una compra, tocá «Confirmar pago» y la clienta va a tener acceso a lo que
          compró al instante. Si no llegó, «Rechazar».
        </p>
      </div>

      <div>
        <h2 className="text-2xl font-semibold">Esperando tu confirmación</h2>
        {pendientes.length === 0 ? (
          <p className="mt-4 rounded-lg bg-rubor px-5 py-4">No hay pagos por confirmar.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {pendientes.map((c) => (
              <li key={c.id} className="rounded-lg border-2 border-rosa bg-white px-4 py-4 sm:px-5">
                <Datos compra={c} />
                {c.metodo === "paypal" ? (
                  <p className={`mt-3 rounded-md px-3 py-2 ${c.cobradoEn ? "bg-menta/40" : "bg-crema"}`}>
                    {c.cobradoEn
                      ? `PayPal confirmó el cobro el ${formatearFecha(c.cobradoEn)}. Si no querés aceptarla, devolvé la plata desde PayPal y la compra se marca sola como reembolsada.`
                      : "PayPal todavía está procesando este pago. Fijate en tu cuenta de PayPal si te pide aceptarlo. Cuando se cobre, vas a poder confirmarlo acá."}
                  </p>
                ) : c.avisoPagoEn ? (
                  <p className="mt-3 rounded-md bg-menta/40 px-3 py-2">
                    Avisó que pagó el {formatearFecha(c.avisoPagoEn)}
                    {c.notaClienta ? (
                      <>
                        : <span className="font-medium">«{c.notaClienta}»</span>
                      </>
                    ) : (
                      "."
                    )}
                  </p>
                ) : (
                  <p className="mt-3 text-chocolate-suave">Todavía no avisó que pagó.</p>
                )}
                <div className="mt-4 flex flex-wrap gap-3">
                  {(c.metodo !== "paypal" || c.cobradoEn) && (
                    <form action={confirmarPago}>
                      <input type="hidden" name="id" value={c.id} />
                      <button
                        type="submit"
                        className="min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave"
                      >
                        Confirmar pago
                      </button>
                    </form>
                  )}
                  {c.metodo !== "paypal" && (
                    <form action={rechazarPago}>
                      <input type="hidden" name="id" value={c.id} />
                      <BotonConfirmar pregunta={`¿Rechazar la compra n.º ${c.id} de ${c.email}? La clienta no va a tener acceso.`}>
                        Rechazar
                      </BotonConfirmar>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-semibold">Historial</h2>
        {resueltas.length === 0 ? (
          <p className="mt-4 text-chocolate-suave">Todavía no hay pagos confirmados ni rechazados.</p>
        ) : (
          <ul className="mt-4 divide-y divide-crema border-y border-crema">
            {resueltas.map((c) => (
              <li key={c.id} className="py-4">
                <Datos compra={c} />
                <p className="mt-2">
                  <span className={c.estado === "aprobada" ? "font-medium" : "font-medium text-red-800"}>{ESTADO[c.estado]}</span>
                  {c.aprobadaEn ? ` el ${formatearFecha(c.aprobadaEn)}` : ""}
                </p>
                {(c.estado === "aprobada" || c.estado === "reembolsada") && <p className="text-chocolate-suave">{uso(c)}</p>}
                {c.estado === "rechazada" && c.metodo !== "paypal" && (
                  <form action={confirmarPago} className="mt-2">
                    <input type="hidden" name="id" value={c.id} />
                    <BotonConfirmar pregunta={`¿Confirmar igual el pago de la compra n.º ${c.id}?`}>Confirmar igual</BotonConfirmar>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

// Lo que sirve como prueba de entrega si la clienta reclama el pago.
function uso({ vistoEn, descargadoEn }: CompraConProducto) {
  if (!vistoEn && !descargadoEn) return "Sin registro de que lo haya abierto.";
  return [vistoEn && `Lo abrió por primera vez el ${formatearFecha(vistoEn)}.`, descargadoEn && `Lo descargó el ${formatearFecha(descargadoEn)}.`]
    .filter(Boolean)
    .join(" ");
}

function Datos({ compra: c }: { compra: CompraConProducto }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <div className="min-w-0">
        <p className="text-lg font-semibold">{c.titulo || "Producto borrado"}</p>
        <p className="break-all text-chocolate-suave">{c.email}</p>
        <p className="text-chocolate-suave">
          Compra n.º {c.id}, {METODO[c.metodo]}, {formatearFecha(c.creadoEn)}
        </p>
      </div>
      <p className="text-2xl font-semibold tabular-nums">{formatearPrecio(c.montoCentavos / 100, c.moneda, "es")}</p>
    </div>
  );
}

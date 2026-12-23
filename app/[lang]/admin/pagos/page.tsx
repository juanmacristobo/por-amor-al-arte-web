import Link from "next/link";
import { asegurarAdmin } from "@/lib/admin";
import { arrepentimientosPendientes } from "@/lib/arrepentimientos";
import { comprasPanel, formatearFecha, type CompraConProducto } from "@/lib/compras";
import { formatearPrecio } from "@/lib/formato";
import { idiomaActual } from "../../diccionarios";
import { BotonConfirmar } from "../BotonConfirmar";
import { ayuda, botonPrincipal, botonSecundario, campo, vacio } from "../estilos";
import { Arrepentimientos } from "./Arrepentimientos";
import { confirmarPago, devolverAcceso, marcarReembolsada, rechazarPago } from "./acciones";

const METODO = { transferencia: "Transferencia", efectivo: "Efectivo", paypal: "PayPal", gratis: "Gratis" } as const;

// Cada estado tiene su color, y siempre va con la palabra: no hay que adivinar por el color.
const ESTADO = {
  pendiente: { texto: "Por confirmar", acceso: "Sin acceso todavía", tarjeta: "border-amber-400 bg-amber-50", etiqueta: "bg-amber-300 text-musgo" },
  aprobada: { texto: "Confirmado", acceso: "Tiene acceso", tarjeta: "border-green-600 bg-green-50", etiqueta: "bg-green-700 text-white" },
  reembolsada: { texto: "Reembolsado", acceso: "Ya no tiene acceso", tarjeta: "border-violet-500 bg-violet-50", etiqueta: "bg-violet-700 text-white" },
  rechazada: { texto: "Rechazado", acceso: "Sin acceso", tarjeta: "border-red-500 bg-red-50", etiqueta: "bg-red-700 text-white" },
} as const;

export default async function PaginaPagos({ searchParams }: PageProps<"/[lang]/admin/pagos">) {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const pedido = (await searchParams).buscar;
  const buscar = (typeof pedido === "string" ? pedido : "").trim().slice(0, 120);
  const { pendientes, resueltas } = await comprasPanel(buscar);
  const pedidos = await arrepentimientosPendientes();
  const url = `/${idioma}/admin/pagos`;

  return (
    <section className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Pagos</h1>
        <p className="mt-1 text-musgo-suave">
          Cuando te llegue la plata, tocá «Confirmar pago» y la clienta recibe el acceso al instante.
        </p>
      </div>

      <Arrepentimientos pedidos={pedidos} url={url} />

      <div>
        <h2 className="text-2xl font-semibold">Esperando tu confirmación</h2>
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
            <Link href={url} className="inline-flex min-h-12 items-center underline underline-offset-4">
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
        <span className={`rounded-full px-3 py-0.5 font-semibold ${e.etiqueta}`}>{e.texto}</span>
        <span className="font-medium">{e.acceso}</span>
      </p>
      <div className="mt-2.5 flex items-start justify-between gap-x-4">
        <p className="min-w-0 text-lg font-semibold break-words">{c.titulo || "Producto borrado"}</p>
        <p className="shrink-0 text-xl font-semibold tabular-nums">{monto(c)}</p>
      </div>
      <p className="break-all">{c.email}</p>
      <p className={ayuda}>
        Compra n.º {c.id}, {METODO[c.metodo]}, {formatearFecha(c.creadoEn)}
      </p>
      <div className="mt-2 space-y-1">{children}</div>
    </li>
  );
}

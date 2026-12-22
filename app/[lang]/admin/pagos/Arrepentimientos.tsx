import Link from "next/link";
import { evaluar, type arrepentimientosPendientes, type Veredicto } from "@/lib/arrepentimientos";
import { formatearFecha } from "@/lib/compras";
import { formatearPrecio } from "@/lib/formato";
import { BotonConfirmar } from "../BotonConfirmar";
import { resolverArrepentimiento } from "./acciones";

const VEREDICTO: Record<Veredicto, { texto: string; ayuda: string; etiqueta: string }> = {
  corresponde: {
    texto: "Corresponde devolver",
    ayuda: "Lo pidió a tiempo y no lo había abierto. Devolvé la plata y después marcá la compra como reembolsada en el Historial.",
    etiqueta: "bg-green-700 text-white",
  },
  abierta: {
    texto: "No corresponde",
    ayuda: "Ya lo había abierto. Solo hay que devolver si el producto tiene una falla.",
    etiqueta: "bg-red-700 text-white",
  },
  vencido: {
    texto: "No corresponde",
    ayuda: "Pasaron más de 10 días. Solo hay que devolver si el producto tiene una falla.",
    etiqueta: "bg-red-700 text-white",
  },
  pendiente: {
    texto: "Pago sin confirmar",
    ayuda: "Si la plata llegó, devolvela. Después rechazá la compra acá abajo.",
    etiqueta: "bg-amber-300 text-chocolate",
  },
  reembolsada: { texto: "Ya reembolsada", ayuda: "No hay nada más que hacer.", etiqueta: "bg-violet-700 text-white" },
};

type Pedidos = Awaited<ReturnType<typeof arrepentimientosPendientes>>;

export function Arrepentimientos({ pedidos, url }: { pedidos: Pedidos; url: string }) {
  if (pedidos.length === 0) return null;
  return (
    <div id="arrepentimientos" className="scroll-mt-24">
      <h2 className="text-2xl font-semibold">Pedidos de arrepentimiento</h2>
      <p className="mt-2 max-w-prose">Respondé cada uno por email dentro de las 24 horas y después tocá «Ya le respondí».</p>
      <ul className="mt-4 space-y-4">
        {pedidos.map((p) => (
          <li key={p.id} className="rounded-lg border-2 border-chocolate/40 bg-white px-4 py-4 sm:px-5">
            <p className="text-lg font-semibold">{p.codigo}</p>
            <p className="break-all">{p.email}</p>
            {p.telefono && (
              <p>
                Teléfono:{" "}
                <a href={`tel:${p.telefono.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4">
                  {p.telefono}
                </a>
              </p>
            )}
            {p.producto && <p className="break-words">Producto que escribió: «{p.producto}»</p>}
            <p className="text-chocolate-suave">Lo pidió el {formatearFecha(p.creadoEn)}.</p>
            {p.numeroAjeno && (
              <p className="mt-2 font-medium">Puso la compra n.º {p.numeroCompra}, que no es de este email. Preguntale antes de devolver.</p>
            )}
            {p.compras.length === 0 ? (
              <p className="mt-2 font-medium">No hay compras con este email. Puede haber comprado con otro: preguntale.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {p.compras.map((c) => {
                  const v = VEREDICTO[evaluar(c, p.creadoEn)];
                  return (
                    <li key={c.id} className="border-t-2 border-crema pt-3">
                      <p>
                        <span className={`inline-block rounded-full px-3 py-0.5 font-semibold ${v.etiqueta}`}>{v.texto}</span>
                      </p>
                      <p className="mt-2">
                        <span className="font-semibold">{c.titulo || "Producto borrado"}</span>, compra n.º {c.id},{" "}
                        {formatearPrecio(c.montoCentavos / 100, c.moneda, "es")}
                      </p>
                      <p className="text-chocolate-suave">{v.ayuda}</p>
                      {c.estado === "aprobada" && (
                        <Link href={`${url}?buscar=${c.id}#historial`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                          Ver en el Historial
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="mt-3 flex flex-wrap gap-3">
              <a
                href={`mailto:${encodeURIComponent(p.email)}?subject=${encodeURIComponent(`Tu pedido ${p.codigo}, Por Amor al Arte`)}`}
                className="inline-flex min-h-11 items-center rounded-full bg-chocolate px-5 font-medium text-hilo hover:bg-chocolate-suave"
              >
                Responderle por email
              </a>
              <form action={resolverArrepentimiento}>
                <input type="hidden" name="id" value={p.id} />
                <BotonConfirmar borde peligro={false} pregunta={`¿Ya le respondiste a ${p.email}? El pedido ${p.codigo} sale de esta lista.`}>
                  Ya le respondí
                </BotonConfirmar>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

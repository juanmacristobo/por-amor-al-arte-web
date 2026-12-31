import { formatearFecha, type CompraConProducto } from "@/lib/compras";
import { formatearPrecio } from "@/lib/formato";
import { ayuda } from "../estilos";

const METODO = { transferencia: "Transferencia", efectivo: "Efectivo", paypal: "PayPal", gratis: "Gratis" } as const;

// Qué se compró, por cuánto y quién. Se ve igual en Pagos y en el Inicio.
export function ResumenCompra({ compra: c }: { compra: CompraConProducto }) {
  return (
    <>
      <div className="flex items-start justify-between gap-x-4 text-xl leading-snug font-bold">
        <p className="min-w-0 break-words">{c.titulo || "Producto borrado"}</p>
        <p className="shrink-0">{formatearPrecio(c.montoCentavos / 100, c.moneda, "es")}</p>
      </div>
      <p className="break-all">{c.email}</p>
      <p className={ayuda}>
        Compra n.º {c.id}, {METODO[c.metodo]}, {formatearFecha(c.creadoEn)}
        {c.clave && ", sin cuenta"}
      </p>
    </>
  );
}

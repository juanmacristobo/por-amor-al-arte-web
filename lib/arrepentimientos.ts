import "server-only";
import { and, count, desc, eq, gte, inArray, isNull, or, sql } from "drizzle-orm";
import { arrepentimientos, compras } from "@/db/esquema";
import { conProducto, type CompraConProducto } from "./compras";
import { getDB } from "./db";
import type { Idioma } from "./idiomas";
import { DIAS_ARREPENTIMIENTO } from "./legales/tipos";

// Botón de arrepentimiento (Disposición 954/2025). Cualquiera puede pedirlo sin cuenta;
// el pedido queda anotado con un código y la admin lo resuelve desde Pagos.
// Nada de lo que escribe la persona cambia una compra.

// Freno para robots. Es alto a propósito: nunca tiene que molestar a una clienta.
const PEDIDOS_POR_DIA = 200;

// Sin letras ni números que se confundan (0/O, 1/I/L).
const LETRAS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function codigoNuevo() {
  const azar = crypto.getRandomValues(new Uint8Array(8));
  return `ARR-${[...azar].map((n) => LETRAS[n % LETRAS.length]).join("")}`;
}

export type Pedido = { email: string; producto: string; telefono: string | null; numeroCompra: number | null; idioma: Idioma };

/** Anota el pedido y devuelve su código, o null si no se pudo. */
export async function pedirArrepentimiento({ email, producto, telefono, numeroCompra, idioma }: Pedido): Promise<string | null> {
  const db = await getDB();
  // El mismo pedido dos veces (doble toque, o volver a mandarlo) recibe el mismo código.
  const [previo] = await db
    .select({ id: arrepentimientos.id, codigo: arrepentimientos.codigo })
    .from(arrepentimientos)
    .where(
      and(
        eq(arrepentimientos.email, email),
        eq(arrepentimientos.producto, producto),
        numeroCompra === null ? isNull(arrepentimientos.numeroCompra) : eq(arrepentimientos.numeroCompra, numeroCompra),
        isNull(arrepentimientos.resueltoEn),
      ),
    );
  if (previo) {
    if (telefono) await db.update(arrepentimientos).set({ telefono }).where(eq(arrepentimientos.id, previo.id));
    return previo.codigo;
  }

  const ayer = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const [{ n }] = await db.select({ n: count() }).from(arrepentimientos).where(gte(arrepentimientos.creadoEn, ayer));
  if (n >= PEDIDOS_POR_DIA) {
    console.error("Arrepentimientos: se llegó al tope diario");
    return null;
  }

  const codigo = codigoNuevo();
  await db.insert(arrepentimientos).values({ codigo, email, producto, telefono, numeroCompra, idioma, creadoEn: new Date().toISOString() });
  return codigo;
}

// ---------- Panel ----------

const DIA_MS = 24 * 60 * 60 * 1000;
const fechaIso = (iso: string) => new Date(iso.endsWith("Z") ? iso : `${iso}Z`);
/** El día en Argentina (UTC-3, sin horario de verano), como medianoche UTC para poder sumar días. */
const diaArgentino = (iso: string) => Math.floor((fechaIso(iso).getTime() - 3 * 60 * 60 * 1000) / DIA_MS) * DIA_MS;

/** Último día para arrepentirse. Si cae sábado o domingo, pasa al lunes (los feriados no se calculan). */
function ultimoDia(desde: string) {
  let dia = diaArgentino(desde) + DIAS_ARREPENTIMIENTO * DIA_MS;
  while ([0, 6].includes(new Date(dia).getUTCDay())) dia += DIA_MS;
  return dia;
}

export type Veredicto = "corresponde" | "abierta" | "vencido" | "pendiente" | "reembolsada";

/** Qué dice la política de devoluciones sobre esta compra, según cuándo se hizo el pedido. */
export function evaluar(compra: Pick<CompraConProducto, "estado" | "vistoEn" | "descargadoEn" | "enviadoEn" | "aprobadaEn" | "creadoEn">, pedidoEn: string): Veredicto {
  if (compra.estado === "reembolsada") return "reembolsada";
  if (compra.estado !== "aprobada") return "pendiente";
  const pedido = fechaIso(pedidoEn);
  // Cuenta solo si la abrió antes de pedirlo.
  if ([compra.vistoEn, compra.descargadoEn].some((f) => f && fechaIso(f) <= pedido)) return "abierta";
  // Sin cuenta, el plazo empieza cuando se le mandó el link.
  return diaArgentino(pedidoEn) > ultimoDia(compra.enviadoEn ?? compra.aprobadaEn ?? compra.creadoEn) ? "vencido" : "corresponde";
}

/** Los pedidos sin resolver, cada uno con las compras de ese email (o la del número, si coincide). */
export async function arrepentimientosPendientes() {
  const db = await getDB();
  // De a 40: D1 acepta hasta 100 valores por consulta y cada pedido usa dos.
  const pedidos = await db.select().from(arrepentimientos).where(isNull(arrepentimientos.resueltoEn)).orderBy(arrepentimientos.id).limit(40);
  if (pedidos.length === 0) return [];

  const emails = [...new Set(pedidos.map((p) => p.email))];
  const numeros = [...new Set(pedidos.flatMap((p) => p.numeroCompra ?? []))];
  const encontradas = await db
    .select()
    .from(compras)
    .where(
      and(
        inArray(compras.estado, ["pendiente", "aprobada", "reembolsada"]),
        or(inArray(sql`lower(${compras.email})`, emails), numeros.length ? inArray(compras.id, numeros) : undefined),
      ),
    )
    .orderBy(desc(compras.id));
  const lista = await conProducto(encontradas, "es");

  return pedidos.map((p) => {
    const suyas = lista.filter((c) => c.email.toLowerCase() === p.email);
    const exacta = suyas.filter((c) => c.id === p.numeroCompra);
    return {
      ...p,
      compras: exacta.length ? exacta : suyas.slice(0, 5),
      /** Puso un número que no es de una compra suya: puede ser un error o alguien haciéndose pasar por otra. */
      numeroAjeno: p.numeroCompra !== null && exacta.length === 0,
    };
  });
}

export async function contarArrepentimientos() {
  const db = await getDB();
  const [{ n }] = await db.select({ n: count() }).from(arrepentimientos).where(isNull(arrepentimientos.resueltoEn));
  return n;
}

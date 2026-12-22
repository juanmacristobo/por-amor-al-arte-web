import "server-only";
import { and, eq, inArray, isNotNull, isNull, ne, or } from "drizzle-orm";
import { compras } from "@/db/esquema";
import type { usuarioActual } from "./admin";
import type { Compra } from "./compras";
import { SITIO_URL } from "./config";
import { getDB } from "./db";
import type { Idioma } from "./idiomas";

// Pagos con PayPal, con `fetch` en vez de su librería para no agrandar el Worker.
//
// 1. El servidor crea una "orden" con el precio de la base y manda a la clienta a PayPal.
// 2. Ella la aprueba allá. Eso todavía no mueve plata.
// 3. El servidor "captura" la orden: recién ahí se cobra.
// 4. La compra queda marcada como cobrada y la admin la confirma desde Pagos.
//
// Nada de esto habilita contenido: eso lo hace solo la admin (ver admin/pagos/acciones.ts).

const enVivo = () => process.env.PAYPAL_MODO === "live";
const base = () => (enVivo() ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com");

type Usuario = Awaited<ReturnType<typeof usuarioActual>>;

/**
 * Si se le ofrece PayPal a esta persona. En modo de prueba la plata es de mentira:
 * por eso solo lo ven las cuentas con el rol "prueba" en Clerk (y cualquiera en local).
 */
export function ofrecePaypal(usuario: Usuario): boolean {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) return false;
  return enVivo() || process.env.NODE_ENV === "development" || usuario?.publicMetadata?.role === "prueba";
}

// ---------- Pedidos a la API ----------

type Respuesta = { ok: boolean; /** 0 = no contestó. */ estado: number; datos: Record<string, unknown> };

async function enviar(ruta: string, opciones: RequestInit): Promise<Respuesta> {
  try {
    const r = await fetch(base() + ruta, { ...opciones, cache: "no-store", signal: AbortSignal.timeout(15_000) });
    const datos = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    if (!r.ok) {
      const detalle = (datos.details as { issue?: string }[] | undefined)?.[0]?.issue;
      console.error("PayPal", ruta, r.status, datos.name ?? datos.error, detalle ?? "");
    }
    return { ok: r.ok, estado: r.status, datos };
  } catch (e) {
    console.error("PayPal no respondió", ruta, e instanceof Error ? e.name : "");
    return { ok: false, estado: 0, datos: {} };
  }
}

let llave: { valor: string; vence: number } | null = null;

async function llaveDeAcceso(): Promise<string | null> {
  if (llave && llave.vence > Date.now()) return llave.valor;
  const { ok, datos } = await enviar("/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!ok || typeof datos.access_token !== "string") return null;
  llave = { valor: datos.access_token, vence: Date.now() + (Number(datos.expires_in) - 300) * 1000 };
  return llave.valor;
}

/** `cuerpo` va como texto JSON ya armado. */
async function pedir(metodo: "GET" | "POST", ruta: string, cuerpo?: string): Promise<Respuesta> {
  for (let intento = 0; ; intento++) {
    const token = await llaveDeAcceso();
    if (!token) return { ok: false, estado: 0, datos: {} };
    const r = await enviar(ruta, {
      method: metodo,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: cuerpo,
    });
    if (r.estado !== 401 || intento > 0) return r;
    llave = null; // La llave se anuló antes de tiempo: se pide otra y se prueba una vez más.
  }
}

// ---------- Órdenes ----------

type Monto = { currency_code?: string; value?: string };
type Captura = { id: string; status: string; amount?: Monto };
type Orden = {
  id: string;
  status: string;
  links?: { rel: string; href: string }[];
  purchase_units?: { amount?: Monto; payments?: { captures?: Captura[] } }[];
};

const aTexto = (centavos: number) => (centavos / 100).toFixed(2);
const aCentavos = (m?: Monto) => Math.round(Number(m?.value) * 100);

const LOCALE: Record<Idioma, string> = { es: "es-AR", en: "en-US", it: "it-IT" };

/** Crea la orden, la anota en la compra y devuelve la dirección de PayPal para pagar. Null si falló. */
export async function crearOrden(compraId: number, centavos: number, titulo: string, idioma: Idioma): Promise<string | null> {
  const { ok, datos } = await pedir(
    "POST",
    "/v2/checkout/orders",
    JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          custom_id: String(compraId),
          description: titulo.slice(0, 120),
          amount: { currency_code: "USD", value: aTexto(centavos) },
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: "Por Amor al Arte",
            locale: LOCALE[idioma],
            shipping_preference: "NO_SHIPPING",
            user_action: "PAY_NOW",
            return_url: `${SITIO_URL}/api/paypal/vuelta`,
            cancel_url: `${SITIO_URL}/${idioma}/compras/${compraId}`,
          },
        },
      },
    }),
  );
  const orden = datos as Orden;
  const enlace = orden.links?.find((l) => l.rel === "payer-action" || l.rel === "approve")?.href;
  if (!ok || !orden.id || !enlace || !/^https:\/\/www\.(sandbox\.)?paypal\.com\//.test(enlace)) return null;

  const db = await getDB();
  const anotada = await db
    .update(compras)
    .set({ metodo: "paypal", montoCentavos: centavos, moneda: "USD", idExterno: orden.id, idioma })
    .where(and(eq(compras.id, compraId), eq(compras.estado, "pendiente"), isNull(compras.avisoPagoEn)))
    .returning({ id: compras.id });
  return anotada.length ? enlace : null;
}

/** Si esta clienta ya pagó este producto con otra compra: no hay que cobrarle dos veces. */
async function yaPagoOtra(compra: Compra): Promise<boolean> {
  const db = await getDB();
  const [otra] = await db
    .select({ id: compras.id })
    .from(compras)
    .where(
      and(
        ne(compras.id, compra.id),
        eq(compras.usuarioId, compra.usuarioId),
        eq(compras.productoId, compra.productoId),
        or(eq(compras.estado, "aprobada"), and(eq(compras.estado, "pendiente"), isNotNull(compras.cobradoEn))),
      ),
    )
    .limit(1);
  return Boolean(otra);
}

export type Resultado =
  | "cobrada"
  | "en-proceso" // PayPal la está revisando.
  | "sin-pagar"
  | "reembolsada"
  | "desconocida" // No es la orden vigente de ninguna compra.
  | "error"; // No se pudo saber: hay que volver a preguntar.

/**
 * Le pregunta a PayPal cómo está una orden, la cobra si la clienta ya la aprobó
 * y anota el resultado. Se puede llamar las veces que haga falta: la usan la
 * página de vuelta, el webhook y el botón de pagar, y no cobra ni anota dos veces.
 */
export async function sincronizarOrden(ordenId: string): Promise<{ resultado: Resultado; compra: Compra | null }> {
  if (!/^[A-Z0-9]{8,40}$/.test(ordenId)) return { resultado: "desconocida", compra: null };
  const db = await getDB();
  const [compra] = await db.select().from(compras).where(eq(compras.idExterno, ordenId));
  if (!compra) return { resultado: "desconocida", compra: null };
  const fin = (resultado: Resultado) => ({ resultado, compra });

  let r = await pedir("GET", `/v2/checkout/orders/${ordenId}`);
  // Una orden que nadie pagó vence y PayPal la borra.
  if (r.estado === 404) return fin("sin-pagar");
  if (!r.ok) return fin("error");
  let orden = r.datos as Orden;

  if (orden.status === "APPROVED") {
    const monto = orden.purchase_units?.[0]?.amount;
    const corresponde =
      compra.estado === "pendiente" &&
      compra.metodo === "paypal" &&
      monto?.currency_code === compra.moneda &&
      aCentavos(monto) === compra.montoCentavos &&
      !(await yaPagoOtra(compra));
    if (!corresponde) return fin("sin-pagar"); // Sin captura no se cobra nada.

    const captura = await pedir("POST", `/v2/checkout/orders/${ordenId}/capture`, "{}");
    // PayPal cobra cada orden una sola vez. Si la captura dio error (o la hizo
    // otro pedido al mismo tiempo), lo que vale es cómo quedó la orden.
    r = captura.ok ? captura : await pedir("GET", `/v2/checkout/orders/${ordenId}`);
    if (!r.ok) return fin("error");
    orden = r.datos as Orden;
    if (orden.status === "APPROVED" && (captura.estado === 0 || captura.estado >= 500)) return fin("error");
  }

  const pago = orden.purchase_units?.[0]?.payments?.captures?.at(-1);
  const ahora = new Date().toISOString();
  switch (pago?.status) {
    case "COMPLETED":
    case "PARTIALLY_REFUNDED":
      await db
        .update(compras)
        .set({
          estado: "pendiente",
          metodo: "paypal",
          moneda: "USD",
          montoCentavos: aCentavos(pago.amount) || compra.montoCentavos,
          cobradoEn: ahora,
          avisoPagoEn: compra.avisoPagoEn ?? ahora,
        })
        .where(and(eq(compras.id, compra.id), isNull(compras.cobradoEn), inArray(compras.estado, ["pendiente", "rechazada"])));
      return fin("cobrada");
    case "PENDING":
      await db
        .update(compras)
        .set({ metodo: "paypal", avisoPagoEn: ahora })
        .where(and(eq(compras.id, compra.id), eq(compras.estado, "pendiente"), isNull(compras.avisoPagoEn)));
      return fin("en-proceso");
    case "REFUNDED":
      await marcarReembolsada(ordenId);
      return fin("reembolsada");
    case "DECLINED":
    case "FAILED":
      // Estaba en proceso y al final PayPal la rechazó: puede volver a comprar.
      await db
        .update(compras)
        .set({ estado: "rechazada" })
        .where(and(eq(compras.id, compra.id), eq(compras.estado, "pendiente"), isNotNull(compras.avisoPagoEn), isNull(compras.cobradoEn)));
      return fin("sin-pagar");
    default:
      return fin("sin-pagar");
  }
}

/** Se devolvió la plata: la compra deja de dar acceso. */
export async function marcarReembolsada(ordenId: string) {
  const db = await getDB();
  await db
    .update(compras)
    .set({ estado: "reembolsada" })
    .where(and(eq(compras.idExterno, ordenId), eq(compras.metodo, "paypal"), inArray(compras.estado, ["pendiente", "aprobada"])));
}

// ---------- Webhook ----------

/**
 * Le pregunta a PayPal si el aviso lo mandó de verdad. `crudo` es el cuerpo tal como
 * llegó: si se reescribe el JSON, la firma deja de coincidir. Null si PayPal no contestó.
 */
export async function firmaValida(cabeceras: Headers, crudo: string): Promise<boolean | null> {
  const webhook = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhook) return null;
  const campos: Record<string, string | null> = {
    auth_algo: cabeceras.get("paypal-auth-algo"),
    cert_url: cabeceras.get("paypal-cert-url"),
    transmission_id: cabeceras.get("paypal-transmission-id"),
    transmission_sig: cabeceras.get("paypal-transmission-sig"),
    transmission_time: cabeceras.get("paypal-transmission-time"),
  };
  if (Object.values(campos).some((v) => !v)) return false;
  if (!/^https:\/\/api(-m)?\.(sandbox\.)?paypal\.com\//.test(campos.cert_url ?? "")) return false;

  const datos = JSON.stringify({ ...campos, webhook_id: webhook });
  const r = await pedir("POST", "/v1/notifications/verify-webhook-signature", `${datos.slice(0, -1)},"webhook_event":${crudo}}`);
  if (!r.ok) return r.estado === 400 ? false : null;
  return r.datos.verification_status === "SUCCESS";
}

export type Aviso = {
  event_type?: string;
  resource?: {
    id?: string;
    supplementary_data?: { related_ids?: { order_id?: string } };
    links?: { rel: string; href: string }[];
  };
};

/** A qué orden se refiere un aviso. "" si a ninguna, null si PayPal no contestó. */
export async function ordenDelAviso({ event_type: tipo = "", resource }: Aviso): Promise<string | null> {
  if (tipo.startsWith("CHECKOUT.ORDER.")) return resource?.id ?? "";
  if (!tipo.startsWith("PAYMENT.CAPTURE.")) return "";
  const directa = resource?.supplementary_data?.related_ids?.order_id;
  if (directa) return directa;
  // En un reembolso, el aviso trae el link al cobro original y de ahí sale la orden.
  const cobro = resource?.links?.find((l) => l.rel === "up")?.href.match(/\/payments\/captures\/([A-Z0-9]+)$/)?.[1];
  if (!cobro) return "";
  const r = await pedir("GET", `/v2/payments/captures/${cobro}`);
  if (!r.ok) return r.estado === 404 ? "" : null;
  return (r.datos as NonNullable<Aviso["resource"]>).supplementary_data?.related_ids?.order_id ?? "";
}

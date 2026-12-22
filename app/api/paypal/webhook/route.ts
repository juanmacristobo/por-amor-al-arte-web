import { revalidatePath } from "next/cache";
import { firmaValida, marcarReembolsada, ordenDelAviso, sincronizarOrden, type Aviso } from "@/lib/paypal";

// Avisos de PayPal. Cubre lo que la página de vuelta no ve: que la clienta cierre la
// pestaña antes de volver, un pago que quedó en revisión o una devolución.
// Con cualquier respuesta que no sea 2xx, PayPal reintenta durante 3 días.
export async function POST(request: Request) {
  const crudo = await request.text();
  let aviso: Aviso;
  try {
    if (crudo.length > 100_000) throw new Error();
    aviso = JSON.parse(crudo);
  } catch {
    return new Response(null, { status: 400 });
  }

  const valida = await firmaValida(request.headers, crudo);
  if (valida === null) return new Response(null, { status: 503 });
  if (!valida) return new Response(null, { status: 400 });

  const ordenId = await ordenDelAviso(aviso);
  if (ordenId === null) return new Response(null, { status: 503 });
  if (!ordenId) return new Response(null, { status: 200 }); // Un aviso que no nos interesa.

  // El aviso solo dice qué orden mirar; el estado se le pregunta a la API.
  const { resultado } = await sincronizarOrden(ordenId);
  if (resultado === "error") return new Response(null, { status: 503 });
  // Contracargo: el banco o PayPal le devolvió la plata a la clienta. La API no lo
  // distingue en el estado del cobro, así que acá vale el aviso firmado.
  if (aviso.event_type === "PAYMENT.CAPTURE.REVERSED") await marcarReembolsada(ordenId);
  revalidatePath("/", "layout");
  return new Response(null, { status: 200 });
}

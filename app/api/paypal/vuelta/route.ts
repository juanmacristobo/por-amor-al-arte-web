import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { SITIO_URL } from "@/lib/config";
import { sincronizarOrden } from "@/lib/paypal";

// PayPal trae a la clienta acá después de aprobar el pago. Lo único que se usa de la
// dirección es el número de orden, para buscarla: si está paga o no lo dice la API.
export async function GET(request: NextRequest) {
  const { resultado, compra } = await sincronizarOrden(request.nextUrl.searchParams.get("token") ?? "");
  // La página de la compra verifica que sea de quien la mira.
  if (!compra) return NextResponse.redirect(new URL("/compras", SITIO_URL));
  revalidatePath("/", "layout");
  const nota = resultado === "sin-pagar" ? "?paypal=no" : resultado === "error" ? "?paypal=error" : "";
  return NextResponse.redirect(new URL(`/${compra.idioma}/compras/${compra.id}${nota}`, SITIO_URL));
}

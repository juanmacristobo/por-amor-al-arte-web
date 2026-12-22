"use server";

import { revalidatePath } from "next/cache";
import { pedirArrepentimiento } from "@/lib/arrepentimientos";
import { esIdioma, IDIOMA_BASE } from "@/lib/idiomas";

export type EstadoPedido = { resultado: "ok"; codigo: string } | { resultado: "email" | "numero" | "error"; email: string; numero: string } | null;

// No hace falta tener cuenta (Disposición 954/2025, art. 1). La respuesta no dice si el email
// o el número existen: si no, cualquiera podría averiguar quién compró.
export async function enviarArrepentimiento(_previo: EstadoPedido, datos: FormData): Promise<EstadoPedido> {
  const email = String(datos.get("email") ?? "").trim().toLowerCase();
  const numero = String(datos.get("numero") ?? "").trim();
  const pedido = String(datos.get("idioma") ?? "");

  if (datos.get("sitio_web")) return { resultado: "error", email, numero };
  if (email.length > 254 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(email)) return { resultado: "email", email, numero };
  if (numero && !/^\d{1,9}$/.test(numero)) return { resultado: "numero", email, numero };

  const codigo = await pedirArrepentimiento(email, numero ? Number(numero) : null, esIdioma(pedido) ? pedido : IDIOMA_BASE);
  if (!codigo) return { resultado: "error", email, numero };
  revalidatePath("/[lang]/admin", "layout");
  return { resultado: "ok", codigo };
}

"use server";

import { revalidatePath } from "next/cache";
import { pedirArrepentimiento } from "@/lib/arrepentimientos";
import { esIdioma, IDIOMA_BASE } from "@/lib/idiomas";

export type EstadoPedido = { resultado: "ok"; codigo: string } | ({ resultado: "email" | "producto" | "telefono" | "error" } & Record<"email" | "producto" | "telefono", string>) | null;

// No hace falta tener cuenta (Disposición 954/2025, art. 1). La respuesta no dice si el email
// o el producto existen: si no, cualquiera podría averiguar quién compró.
export async function enviarArrepentimiento(_previo: EstadoPedido, datos: FormData): Promise<EstadoPedido> {
  const email = String(datos.get("email") ?? "").trim().toLowerCase();
  const producto = String(datos.get("producto") ?? "").trim().replace(/\s+/g, " ").slice(0, 150);
  const telefono = String(datos.get("telefono") ?? "").trim().slice(0, 30);
  // Viene escondido cuando llega desde el detalle de su compra; si no es un número, se ignora.
  const numero = String(datos.get("numero") ?? "");
  const pedido = String(datos.get("idioma") ?? "");

  const escrito = { email, producto, telefono };

  if (datos.get("sitio_web")) return { resultado: "error", ...escrito };
  if (email.length > 254 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(email)) return { resultado: "email", ...escrito };
  if (!producto) return { resultado: "producto", ...escrito };
  const digitos = telefono.replace(/\D/g, "").length;
  if (telefono && (!/^[\d\s()+.-]+$/.test(telefono) || digitos < 6 || digitos > 15)) return { resultado: "telefono", ...escrito };

  const codigo = await pedirArrepentimiento({
    email,
    producto,
    telefono: telefono || null,
    numeroCompra: /^\d{1,9}$/.test(numero) ? Number(numero) : null,
    idioma: esIdioma(pedido) ? pedido : IDIOMA_BASE,
  });
  if (!codigo) return { resultado: "error", ...escrito };
  revalidatePath("/[lang]/admin", "layout");
  return { resultado: "ok", codigo };
}

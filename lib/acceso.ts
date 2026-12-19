import "server-only";
import { and, eq } from "drizzle-orm";
import { compras } from "@/db/esquema";
import { usuarioActual } from "./admin";
import { getDB } from "./db";
import type { Producto } from "./patrones";

// Quién puede ver el contenido de un producto (el PDF y el material extra).
// Se decide siempre en el servidor, nunca en el navegador.
export type Acceso =
  | { puede: true; motivo: "admin" | "gratis" | "compra"; email: string }
  | { puede: false; motivo: "sin-sesion" | "sin-compra" };

export async function accesoA(producto: Pick<Producto, "id" | "gratis">): Promise<Acceso> {
  const usuario = await usuarioActual();
  if (!usuario) return { puede: false, motivo: "sin-sesion" };
  const email = usuario.primaryEmailAddress?.emailAddress ?? "";

  if (usuario.publicMetadata?.role === "admin") return { puede: true, motivo: "admin", email };
  if (producto.gratis) return { puede: true, motivo: "gratis", email };

  const db = await getDB();
  const [compra] = await db
    .select({ id: compras.id })
    .from(compras)
    .where(and(eq(compras.usuarioId, usuario.id), eq(compras.productoId, producto.id), eq(compras.estado, "aprobada")))
    .limit(1);
  return compra ? { puede: true, motivo: "compra", email } : { puede: false, motivo: "sin-compra" };
}

import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { compras } from "@/db/esquema";
import { usuarioActual } from "./admin";
import { getDB } from "./db";
import type { Producto } from "./patrones";

// Quién puede ver el contenido de un producto (el PDF y el material extra).
// Se decide siempre en el servidor, nunca en el navegador.
export type Acceso =
  | { puede: true; motivo: "admin" | "gratis"; email: string }
  | { puede: true; motivo: "compra"; email: string; compraId: number }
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
  return compra ? { puede: true, motivo: "compra", email, compraId: compra.id } : { puede: false, motivo: "sin-compra" };
}

/**
 * Anota la primera vez que alguien abre o descarga lo que compró. Sirve para mostrar
 * que se entregó si después reclama el pago. Si falla, no le corta el acceso.
 */
export async function registrarUso(acceso: Acceso, uso: "visto" | "descargado") {
  if (!acceso.puede || acceso.motivo !== "compra") return;
  const ahora = new Date().toISOString();
  try {
    const db = await getDB();
    await db
      .update(compras)
      .set(uso === "visto" ? { vistoEn: ahora } : { descargadoEn: ahora })
      .where(and(eq(compras.id, acceso.compraId), isNull(uso === "visto" ? compras.vistoEn : compras.descargadoEn)));
  } catch (e) {
    console.error("No se pudo registrar el uso de la compra", acceso.compraId, e);
  }
}

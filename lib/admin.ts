import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";

// La administradora se marca en Clerk con publicMetadata = { "role": "admin" }.
// Esta verificación se hace en el servidor, en cada página y acción del panel:
// esconder un botón no alcanza para proteger nada.

// `cache` evita pedirle el usuario a Clerk varias veces en la misma visita.
export const usuarioActual = cache(() => currentUser());

export async function esAdmin(): Promise<boolean> {
  const usuario = await usuarioActual();
  return usuario?.publicMetadata?.role === "admin";
}

export class SinPermiso extends Error {
  constructor() {
    super("Solo la administradora puede hacer esto.");
  }
}

/** Para Server Actions y rutas de API: corta todo si quien llama no es la admin. */
export async function exigirAdmin(): Promise<{ id: string; email: string }> {
  const usuario = await usuarioActual();
  if (usuario?.publicMetadata?.role !== "admin") throw new SinPermiso();
  return { id: usuario.id, email: usuario.primaryEmailAddress?.emailAddress ?? "" };
}

/** Para páginas del panel: si no es la admin, responde "no encontrado". */
export async function asegurarAdmin(): Promise<void> {
  if (!(await esAdmin())) notFound();
}

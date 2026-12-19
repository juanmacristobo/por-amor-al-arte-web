import "server-only";
import { currentUser } from "@clerk/nextjs/server";

// La administradora se marca en Clerk con publicMetadata = { "role": "admin" }.
// Esta verificación se hace en el servidor, en cada página y acción del panel:
// esconder un botón no alcanza para proteger nada.
export async function esAdmin(): Promise<boolean> {
  const usuario = await currentUser();
  return usuario?.publicMetadata?.role === "admin";
}

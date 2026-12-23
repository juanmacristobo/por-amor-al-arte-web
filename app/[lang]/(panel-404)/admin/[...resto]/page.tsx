import { notFound } from "next/navigation";
import { connection } from "next/server";

// Direcciones del panel que no existen (sin esto las atraparía la ruta comodín del sitio público).
// Está afuera de la carpeta admin a propósito: ahí adentro, sin sesión de administradora, el layout
// muestra "Iniciar sesión" sin ejecutar la página, y la respuesta sería 200 en vez de 404.
export default async function PaginaInexistente() {
  await connection();
  notFound();
}

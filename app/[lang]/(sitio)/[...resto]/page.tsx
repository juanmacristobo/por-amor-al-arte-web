import { notFound } from "next/navigation";
import { connection } from "next/server";

// Ruta comodín: atrapa las direcciones que no coinciden con ninguna otra página y responde 404
// con el diseño del sitio. Next siempre prefiere la ruta más específica, así que no tapa ninguna.
export default async function CualquierOtraDireccion() {
  // Se arma en cada visita: no tiene sentido guardar una página por cada dirección inventada.
  await connection();
  notFound();
}

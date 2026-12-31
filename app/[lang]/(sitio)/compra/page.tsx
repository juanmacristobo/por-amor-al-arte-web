import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { compraPorClave, leerClave } from "@/lib/compras";
import { idiomaActual } from "../../diccionarios";
import { DetalleCompra } from "../compras/DetalleCompra";

// La dirección lleva la clave: que no la guarde un buscador ni viaje a otro sitio al tocar un link.
export const metadata: Metadata = { robots: { index: false }, referrer: "no-referrer" };

// Una compra sin cuenta. La clave del link es la que demuestra que es suya.
export default async function CompraSinCuenta({ searchParams }: PageProps<"/[lang]/compra">) {
  const compra = await compraPorClave(leerClave((await searchParams).clave), await idiomaActual());
  if (!compra) notFound();
  return <DetalleCompra compra={compra} />;
}

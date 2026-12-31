import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { esAdmin, usuarioActual } from "@/lib/admin";
import { leerCompra } from "@/lib/compras";
import { getDiccionario, idiomaActual } from "../../../diccionarios";
import { PantallaAviso, botonPrincipal } from "../../../componentes/PantallaAviso";
import { BotonEntrar } from "../../../componentes/Sesion";
import { DetalleCompra } from "../DetalleCompra";

export const metadata: Metadata = { robots: { index: false } };

export default async function PaginaCompra({ params }: PageProps<"/[lang]/compras/[id]">) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const usuario = await usuarioActual();
  // Sin sesión se pide entrar sea cual sea el número, sin decir si esa compra existe.
  if (!usuario) {
    return (
      <PantallaAviso titulo={dic.errores.sinSesion.titulo} texto={dic.errores.sinSesion.texto}>
        <BotonEntrar volverA={`/${idioma}/compras/${id}`} className={botonPrincipal}>
          {dic.compra.entrar}
        </BotonEntrar>
      </PantallaAviso>
    );
  }
  const compra = await leerCompra(id, idioma);
  // Cada clienta ve solo sus compras (la admin puede ver todas).
  if (!compra || (compra.usuarioId !== usuario.id && !(await esAdmin()))) notFound();

  return <DetalleCompra compra={compra} />;
}

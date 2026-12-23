import Link from "next/link";
import { getDiccionario, idiomaActual } from "../../../diccionarios";
import { PantallaAviso, botonPrincipal } from "../../../componentes/PantallaAviso";

// El mismo mensaje si la compra no existe o si es de otra cuenta: no se revela cuál de las dos.
export default async function CompraNoEncontrada() {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  return (
    <PantallaAviso titulo={dic.errores.compra.titulo} texto={dic.errores.compra.texto}>
      <Link href={`/${idioma}/compras`} className={botonPrincipal}>
        {dic.compra.misCompras}
      </Link>
    </PantallaAviso>
  );
}

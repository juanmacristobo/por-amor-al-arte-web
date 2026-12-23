import Link from "next/link";
import { getDiccionario, idiomaActual } from "../diccionarios";
import { PantallaAviso, botonPrincipal, botonSecundario } from "./PantallaAviso";

type Cual = "patron" | "curso" | "clase" | "producto";

// Patrón, curso, clase o compra de algo que no existe o que ya no está publicado.
export async function NoDisponible({ cual }: { cual: Cual }) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const patrones = { href: `/${idioma}/patrones`, texto: dic.hero.verPatrones };
  const cursos = { href: `/${idioma}/cursos`, texto: dic.hero.verCursos };
  // Primero lo que estaba buscando.
  const [primero, segundo] = cual === "curso" || cual === "clase" ? [cursos, patrones] : [patrones, cursos];

  return (
    <PantallaAviso titulo={dic.errores[cual].titulo} texto={dic.errores[cual].texto}>
      <Link href={primero.href} className={botonPrincipal}>
        {primero.texto}
      </Link>
      <Link href={segundo.href} className={botonSecundario}>
        {segundo.texto}
      </Link>
    </PantallaAviso>
  );
}

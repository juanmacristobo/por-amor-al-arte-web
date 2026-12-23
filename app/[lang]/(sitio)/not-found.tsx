import Link from "next/link";
import { TEXTOS_ERROR } from "@/lib/textos-error";
import { getDiccionario, idiomaActual } from "../diccionarios";
import { HebraSuelta } from "../componentes/HebraSuelta";
import { PantallaAviso, botonPrincipal, botonSecundario } from "../componentes/PantallaAviso";

// Cualquier dirección del sitio público que no existe (llega desde [...resto]/page.tsx).
export default async function NoExiste() {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  return (
    <PantallaAviso
      titulo={dic.errores.noExiste.titulo}
      texto={dic.errores.noExiste.texto}
      dibujo={<HebraSuelta className="mb-8 h-auto w-full max-w-[26rem]" />}
    >
      <Link href={`/${idioma}`} className={botonPrincipal}>
        {TEXTOS_ERROR[idioma].inicio}
      </Link>
      <Link href={`/${idioma}/patrones`} className={botonSecundario}>
        {dic.hero.verPatrones}
      </Link>
      <Link href={`/${idioma}/cursos`} className={botonSecundario}>
        {dic.hero.verCursos}
      </Link>
    </PantallaAviso>
  );
}

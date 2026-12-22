import type { Metadata } from "next";
import { leerAjustes } from "@/lib/ajustes";
import { completar } from "@/lib/formato";
import { TEXTOS_LEGALES, VERSION_TERMINOS, LEYENDA_AAIP } from "@/lib/legales";
import { DocumentoLegal } from "../../componentes/DocumentoLegal";
import { getDiccionario, idiomaActual } from "../../diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${TEXTOS_LEGALES[await idiomaActual()].privacidad.titulo} | Por Amor al Arte` };
}

export default async function PaginaPrivacidad() {
  const idioma = await idiomaActual();
  const t = (await getDiccionario()).legales;
  const fecha = new Intl.DateTimeFormat(idioma, { dateStyle: "long", timeZone: "UTC" }).format(new Date(VERSION_TERMINOS));

  return (
    <DocumentoLegal
      doc={TEXTOS_LEGALES[idioma].privacidad}
      fecha={completar(t.actualizado, { fecha })}
      tituloDatos={t.responsable}
      ajustes={await leerAjustes()}
      t={t}
    >
      <p lang="es" className="mt-9 rounded-lg border-2 border-crema px-5 py-4 text-base">
        {LEYENDA_AAIP}
      </p>
    </DocumentoLegal>
  );
}

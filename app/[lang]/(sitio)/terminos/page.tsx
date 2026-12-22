import type { Metadata } from "next";
import { leerAjustes } from "@/lib/ajustes";
import { completar } from "@/lib/formato";
import { TEXTOS_LEGALES, VERSION_TERMINOS } from "@/lib/legales";
import { DocumentoLegal } from "../../componentes/DocumentoLegal";
import { getDiccionario, idiomaActual } from "../../diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${TEXTOS_LEGALES[await idiomaActual()].terminos.titulo} | Por Amor al Arte` };
}

export default async function PaginaTerminos() {
  const idioma = await idiomaActual();
  const t = (await getDiccionario()).legales;
  const fecha = new Intl.DateTimeFormat(idioma, { dateStyle: "long", timeZone: "UTC" }).format(new Date(VERSION_TERMINOS));

  return (
    <DocumentoLegal
      doc={TEXTOS_LEGALES[idioma].terminos}
      fecha={completar(t.actualizado, { fecha })}
      tituloDatos={t.quienVende}
      ajustes={await leerAjustes()}
      t={t}
    />
  );
}

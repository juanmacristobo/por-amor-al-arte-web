import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { esIdioma, type Idioma } from "@/lib/idiomas";
import type es from "./diccionarios/es.json";

// El español define la forma del diccionario: los otros idiomas tienen que tener las mismas claves.
export type Diccionario = typeof es;

// Textos de la interfaz por idioma. Solo se cargan en el servidor:
// al navegador llega el HTML ya traducido.
const diccionarios: Record<Idioma, () => Promise<Diccionario>> = {
  es: () => import("./diccionarios/es.json").then((m) => m.default),
  en: () => import("./diccionarios/en.json").then((m) => m.default),
  it: () => import("./diccionarios/it.json").then((m) => m.default),
};

export async function idiomaActual(): Promise<Idioma> {
  const idioma = await lang();
  if (!esIdioma(idioma)) notFound();
  return idioma;
}

export async function getDiccionario(): Promise<Diccionario> {
  return diccionarios[await idiomaActual()]();
}

/** Para los emails, que se escriben en el idioma de quien los recibe y no en el de la página. */
export const diccionarioDe = (idioma: Idioma): Promise<Diccionario> => diccionarios[idioma]();

import type { Idioma } from "../idiomas";
import { en } from "./en";
import { es } from "./es";
import { pt } from "./pt";
import type { TextosLegales } from "./tipos";

export * from "./tipos";
export const TEXTOS_LEGALES: Record<Idioma, TextosLegales> = { es, en, pt };

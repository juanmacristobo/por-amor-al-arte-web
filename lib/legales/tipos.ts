// Cambiarla cada vez que cambien los términos: cada compra guarda con qué versión se aceptó.
export const VERSION_TERMINOS = "2026-12-22";

/** Plazo legal para arrepentirse, en días corridos (Ley 24.240, art. 34). */
export const DIAS_ARREPENTIMIENTO = 10;

export type Seccion = { id?: string; titulo: string; parrafos: string[]; lista?: string[] };
export type Documento = { titulo: string; bajada: string; secciones: Seccion[] };
export type TextosLegales = { terminos: Documento; privacidad: Documento };

/** Texto exacto que pide la Resolución AAIP 14/2018, art. 3. No se traduce ni se cambia. */
export const LEYENDA_AAIP =
  "LA AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.";

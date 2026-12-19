import "server-only";
import { exigirAdmin, SinPermiso } from "./admin";
import { esIdioma } from "./idiomas";

// Ayudas que comparten las acciones del panel (patrones, cursos).

export type Estado = { ok: boolean; mensaje: string } | null;

/** null si es la admin; si no, el mensaje para mostrar. */
export async function verificar(): Promise<Estado> {
  try {
    await exigirAdmin();
    return null;
  } catch (e) {
    if (e instanceof SinPermiso) return { ok: false, mensaje: e.message };
    throw e;
  }
}

export const texto = (datos: FormData, campo: string, max = 5000) => String(datos.get(campo) ?? "").trim().slice(0, max);

export const idDe = (datos: FormData, campo = "id") => {
  const n = Number(datos.get(campo));
  return Number.isInteger(n) && n > 0 ? n : null;
};

export const idiomaPanel = (datos: FormData) => {
  const i = String(datos.get("idioma") ?? "");
  return esIdioma(i) ? i : "es";
};

/** "9.500" o "9500" -> 950000 centavos; "10,50" -> 1050. Vacío -> null. */
export function aCentavos(valor: string): number | null | "error" {
  const limpio = valor.replace(/\s/g, "");
  if (!limpio) return null;
  // Formato argentino: punto de miles y coma decimal.
  const normal = limpio.includes(",") ? limpio.replace(/\./g, "").replace(",", ".") : limpio.replace(/\.(?=\d{3}(\D|$))/g, "");
  const numero = Number(normal);
  if (!Number.isFinite(numero) || numero < 0) return "error";
  return Math.round(numero * 100);
}

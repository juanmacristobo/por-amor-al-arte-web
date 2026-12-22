"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin, SinPermiso } from "@/lib/admin";
import { guardarAjustes } from "@/lib/ajustes";
import { normalizarWhatsApp } from "@/lib/config";
import { normalizarPaypal } from "@/lib/paypal";

export type EstadoAjustes = { ok: boolean; mensaje: string } | null;

/** El último número del CUIT/CUIL se calcula con los otros diez: así se detectan errores de tipeo. */
function cuitValido(cuit: string) {
  if (cuit.length !== 11) return false;
  const suma = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2].reduce((total, peso, i) => total + peso * Number(cuit[i]), 0);
  return (11 - (suma % 11)) % 11 === Number(cuit[10]);
}

export async function guardarAjustesAccion(_previo: EstadoAjustes, datos: FormData): Promise<EstadoAjustes> {
  try {
    await exigirAdmin();
  } catch (e) {
    if (e instanceof SinPermiso) return { ok: false, mensaje: e.message };
    throw e;
  }

  const whatsapp = normalizarWhatsApp(String(datos.get("whatsapp") ?? ""));
  // Números argentinos de celular en formato internacional: 54 9 + área + número (12 a 13 dígitos).
  if (whatsapp.length < 10 || whatsapp.length > 15) {
    return {
      ok: false,
      mensaje: "Revisá el número de WhatsApp: tiene que incluir el código de país, por ejemplo +54 9 291 575-2738.",
    };
  }

  const alias = String(datos.get("alias") ?? "").trim().slice(0, 40);
  const titular = String(datos.get("titular") ?? "").trim().slice(0, 80);
  const cbu = String(datos.get("cbu") ?? "").replace(/\D/g, "");
  // El CBU (o CVU) tiene siempre 22 números. Es opcional: con el alias alcanza.
  if (cbu && cbu.length !== 22) {
    return { ok: false, mensaje: "El CBU tiene que tener 22 números. Si no querés mostrarlo, dejalo vacío." };
  }

  const paypal = normalizarPaypal(String(datos.get("paypal") ?? ""));
  if (paypal === null) {
    return { ok: false, mensaje: "Revisá PayPal: tiene que ser tu link, por ejemplo paypal.me/tunombre. El email no sirve, porque no permite poner el monto. Si no lo querés usar, dejalo vacío." };
  }

  const texto = (campo: string, largo: number) => String(datos.get(campo) ?? "").trim().slice(0, largo);
  const cuit = texto("legalCuit", 20).replace(/\D/g, "");
  if (cuit && !cuitValido(cuit)) {
    return { ok: false, mensaje: "Revisá el CUIT o CUIL: son 11 números y alguno no coincide." };
  }
  const legalEmail = texto("legalEmail", 254).toLowerCase();
  if (legalEmail && !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(legalEmail)) {
    return { ok: false, mensaje: "Revisá el email para consultas, parece que le falta algo." };
  }

  await guardarAjustes({
    whatsapp,
    alias,
    titular,
    cbu,
    paypal,
    legalNombre: texto("legalNombre", 120),
    legalCuit: cuit && `${cuit.slice(0, 2)}-${cuit.slice(2, 10)}-${cuit.slice(10)}`,
    legalDomicilio: texto("legalDomicilio", 160),
    legalEmail,
    legalHorario: texto("legalHorario", 120),
  });
  revalidatePath("/", "layout");
  return { ok: true, mensaje: "Ajustes guardados." };
}

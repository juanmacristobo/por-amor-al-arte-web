"use client";

import { useActionState } from "react";
import { enlaceWhatsApp } from "@/lib/config";
import type { Diccionario } from "../../diccionarios";
import { enviarArrepentimiento, type EstadoPedido } from "./acciones";

const campo = "mt-2 min-h-12 w-full rounded-lg border-2 border-chocolate/40 bg-white px-4 text-base focus:border-chocolate";

type Props = { idioma: string; email: string; producto: string; numero: string; whatsapp: string; textos: Diccionario["arrepentimiento"] };

export function FormArrepentimiento({ idioma, email, producto, numero, whatsapp, textos: t }: Props) {
  const [estado, accion, enviando] = useActionState<EstadoPedido, FormData>(enviarArrepentimiento, null);

  if (estado?.resultado === "ok") {
    return (
      <div role="status" className="mt-8 rounded-lg bg-menta/40 px-5 py-5">
        <h2 className="text-2xl font-medium">{t.listo}</h2>
        <p className="mt-3">{t.codigo}</p>
        <p className="mt-1 text-3xl font-medium select-all">{estado.codigo}</p>
        <p className="mt-3">{t.listoTexto}</p>
        <p className="mt-3">
          {t.contacto}{" "}
          <a
            href={enlaceWhatsApp(whatsapp, estado.codigo)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline decoration-chocolate decoration-2 underline-offset-4"
          >
            +{whatsapp}
          </a>
        </p>
      </div>
    );
  }

  const error = estado && { email: t.errorEmail, producto: t.errorProducto, telefono: t.errorTelefono, error: t.error }[estado.resultado];
  return (
    <form action={accion} className="mt-8 space-y-6">
      <input type="hidden" name="idioma" value={idioma} />
      <input type="hidden" name="numero" value={numero} />
      {/* Trampa para robots: las personas no ven este campo. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label htmlFor="email" className="block text-xl font-medium">
          {t.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          defaultValue={estado?.email ?? email}
          aria-invalid={estado?.resultado === "email" || undefined}
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="producto" className="block text-xl font-medium">
          {t.producto}
        </label>
        <input
          id="producto"
          name="producto"
          required
          maxLength={150}
          autoComplete="off"
          defaultValue={estado?.producto ?? producto}
          aria-invalid={estado?.resultado === "producto" || undefined}
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="telefono" className="block text-xl font-medium">
          {t.telefono}
        </label>
        <p id="ayuda-telefono" className="mt-1 text-chocolate-suave">
          {t.telefonoAyuda}
        </p>
        <input
          id="telefono"
          name="telefono"
          type="tel"
          maxLength={30}
          autoComplete="tel"
          defaultValue={estado?.telefono ?? ""}
          aria-describedby="ayuda-telefono"
          aria-invalid={estado?.resultado === "telefono" || undefined}
          className={campo}
        />
      </div>
      <div>
        <button
          type="submit"
          disabled={enviando}
          className="min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave disabled:opacity-60"
        >
          {enviando ? t.enviando : t.enviar}
        </button>
        <p role="status" className="mt-3 font-medium text-red-800">
          {error}
        </p>
      </div>
    </form>
  );
}

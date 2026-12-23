"use client";

import { useActionState } from "react";
import { enlaceWhatsApp } from "@/lib/config";
import type { Diccionario } from "../../diccionarios";
import { enlaceSuelto } from "../../componentes/PaginaInterna";
import { botonPrincipal } from "../../componentes/PantallaAviso";
import { enviarArrepentimiento, type EstadoPedido } from "./acciones";

const campo = "mt-2 min-h-12 w-full rounded-md border-2 border-oliva bg-white px-4 text-base focus:border-musgo";

type Props = { idioma: string; email: string; producto: string; numero: string; whatsapp: string; textos: Diccionario["arrepentimiento"] };

export function FormArrepentimiento({ idioma, email, producto, numero, whatsapp, textos: t }: Props) {
  const [estado, accion, enviando] = useActionState<EstadoPedido, FormData>(enviarArrepentimiento, null);

  if (estado?.resultado === "ok") {
    return (
      <div role="status" className="bg-salvia px-5 py-5">
        <h2 className="text-2xl font-medium">{t.listo}</h2>
        <p className="mt-3">{t.codigo}</p>
        <p className="mt-1 text-3xl font-medium select-all [font-feature-settings:'kern','lnum','tnum']">{estado.codigo}</p>
        <p className="mt-3">{t.listoTexto}</p>
        <p className="mt-3">
          {t.contacto}{" "}
          <a
            href={enlaceWhatsApp(whatsapp, estado.codigo)}
            target="_blank"
            rel="noopener noreferrer"
            className={enlaceSuelto}
          >
            +{whatsapp}
          </a>
        </p>
      </div>
    );
  }

  const error = estado && { email: t.errorEmail, producto: t.errorProducto, telefono: t.errorTelefono, error: t.error }[estado.resultado];
  return (
    <form action={accion} className="space-y-6">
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
        <p id="ayuda-telefono" className="mt-1 text-musgo-suave">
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
          className={`disabled:opacity-60 ${botonPrincipal}`}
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

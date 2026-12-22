"use client";

import Link from "next/link";
import { useActionState } from "react";
import { suscribirse, type EstadoAlta } from "../(sitio)/novedades/acciones";

type Textos = Record<"etiqueta" | "placeholder" | "boton" | "pronto" | "enviando" | "listo" | "errorEmail" | "error" | "datos" | "datosLink", string>;

export function FormNewsletter({ idioma, activo, textos: t }: { idioma: string; activo: boolean; textos: Textos }) {
  const [estado, accion, enviando] = useActionState<EstadoAlta, FormData>(suscribirse, null);
  const mensaje = !activo
    ? t.pronto
    : estado?.resultado === "ok"
      ? t.listo
      : estado?.resultado === "email"
        ? t.errorEmail
        : estado?.resultado === "error"
          ? t.error
          : "";
  const fallo = estado !== null && estado.resultado !== "ok";

  return (
    <form action={accion} aria-describedby="nota-newsletter">
      <input type="hidden" name="idioma" value={idioma} />
      {/* Trampa para robots: las personas no ven este campo; si viene completo, se ignora el pedido. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" />
      </div>
      {estado?.resultado !== "ok" && (
        <div className="mt-6 flex max-w-xl flex-col gap-3 sm:flex-row">
          <label htmlFor="email-newsletter" className="sr-only">
            {t.etiqueta}
          </label>
          <input
            id="email-newsletter"
            type="email"
            name="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder={t.placeholder}
            defaultValue={estado?.email ?? ""}
            disabled={!activo}
            aria-invalid={estado?.resultado === "email" || undefined}
            className="min-h-12 flex-1 rounded-full border-2 border-chocolate/50 bg-hilo px-5 text-base disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!activo || enviando}
            className="min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? t.enviando : t.boton}
          </button>
        </div>
      )}
      <p
        id="nota-newsletter"
        role="status"
        className={"mt-3 max-w-xl text-base " + (fallo ? "font-medium text-red-800" : activo ? "font-medium" : "text-chocolate-suave")}
      >
        {mensaje}
      </p>
      {activo && estado?.resultado !== "ok" && (
        <p className="mt-2 max-w-xl text-base text-chocolate-suave">
          {t.datos}{" "}
          <Link href={`/${idioma}/privacidad`} className="underline underline-offset-4">
            {t.datosLink}
          </Link>
        </p>
      )}
    </form>
  );
}

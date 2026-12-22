"use client";

import { useActionState } from "react";
import type { Ajustes } from "@/lib/ajustes";
import { guardarAjustesAccion, type EstadoAjustes } from "./acciones";

const campo =
  "mt-2 min-h-12 w-full rounded-lg border-2 border-chocolate/40 bg-white px-4 text-base focus:border-chocolate";

const LEGALES = [
  { id: "legalNombre", etiqueta: "Nombre y apellido", ayuda: "Quien vende, como figura en el DNI." },
  { id: "legalCuit", etiqueta: "CUIT o CUIL", ayuda: "11 números." },
  {
    id: "legalDomicilio",
    etiqueta: "Domicilio para reclamos",
    ayuda: "Lo va a ver todo el mundo: no pongas la dirección de tu casa sin consultarlo antes. Vacío, se muestra solo «Bahía Blanca, Argentina».",
  },
  { id: "legalEmail", etiqueta: "Email para consultas", ayuda: "Lo va a ver todo el mundo." },
  { id: "legalHorario", etiqueta: "Horario de atención", ayuda: "Por ejemplo: lunes a viernes de 9 a 17." },
] as const;

export function FormAjustes({ ajustes }: { ajustes: Ajustes }) {
  const { whatsapp, alias, titular, cbu, paypal } = ajustes;
  const [estado, accion, guardando] = useActionState<EstadoAjustes, FormData>(guardarAjustesAccion, null);

  return (
    <form action={accion} className="mt-6 max-w-lg space-y-6">
      <div>
        <label htmlFor="whatsapp" className="block font-medium">
          Número de WhatsApp
        </label>
        <p id="ayuda-whatsapp" className="mt-1 text-chocolate-suave">
          Con código de país. Los botones de WhatsApp del sitio abren un chat con este número.
        </p>
        <input
          id="whatsapp"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          defaultValue={whatsapp ? `+${whatsapp}` : ""}
          aria-describedby="ayuda-whatsapp"
          className="mt-2 min-h-12 w-full rounded-lg border-2 border-chocolate/40 bg-white px-4 text-base focus:border-chocolate"
        />
      </div>

      <fieldset className="space-y-6 border-t-2 border-crema pt-6">
        <legend className="pt-6 text-2xl font-semibold">Datos para transferencias</legend>
        <p className="text-chocolate-suave">
          Es lo que ve la clienta cuando elige pagar por transferencia. Cargá solo lo necesario: con el alias y el
          titular alcanza.
        </p>
        <div>
          <label htmlFor="alias" className="block font-medium">
            Alias
          </label>
          <input id="alias" name="alias" autoCapitalize="none" autoCorrect="off" spellCheck={false} defaultValue={alias} className={campo} />
        </div>
        <div>
          <label htmlFor="titular" className="block font-medium">
            Titular de la cuenta
          </label>
          <input id="titular" name="titular" autoComplete="name" defaultValue={titular} className={campo} />
        </div>
        <div>
          <label htmlFor="cbu" className="block font-medium">
            CBU o CVU (opcional)
          </label>
          <input id="cbu" name="cbu" inputMode="numeric" defaultValue={cbu} className={campo} />
        </div>
      </fieldset>

      <fieldset className="border-t-2 border-crema pt-6">
        <legend className="pt-6 text-2xl font-semibold">PayPal</legend>
        <label htmlFor="paypal" className="mt-4 block font-medium">
          Tu link de PayPal
        </label>
        <p id="ayuda-paypal" className="mt-1 text-chocolate-suave">
          Por ejemplo, paypal.me/tunombre. En cada compra el sitio le agrega el monto, así la clienta no tiene que
          escribirlo. Lo encontrás entrando a paypal.me con tu cuenta. Si lo dejás vacío, el sitio no ofrece PayPal.
        </p>
        <input
          id="paypal"
          name="paypal"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          defaultValue={paypal}
          aria-describedby="ayuda-paypal"
          className={campo}
        />
      </fieldset>

      <fieldset className="space-y-6 border-t-2 border-crema pt-6">
        <legend className="pt-6 text-2xl font-semibold">Datos de quien vende</legend>
        <p className="text-chocolate-suave">
          Se muestran en los términos y en la política de privacidad. La ley pide que quien vende por internet se
          identifique.
        </p>
        {LEGALES.map(({ id, etiqueta, ayuda }) => (
          <div key={id}>
            <label htmlFor={id} className="block font-medium">
              {etiqueta}
            </label>
            <p id={`ayuda-${id}`} className="mt-1 text-chocolate-suave">
              {ayuda}
            </p>
            <input
              id={id}
              name={id}
              type={id === "legalEmail" ? "email" : "text"}
              inputMode={id === "legalCuit" ? "numeric" : undefined}
              autoComplete="off"
              defaultValue={ajustes[id]}
              aria-describedby={`ayuda-${id}`}
              className={campo}
            />
          </div>
        ))}
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={guardando}
          className="min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave disabled:opacity-60"
        >
          {guardando ? "Guardando…" : "Guardar ajustes"}
        </button>
        <p role="status" className={estado?.ok === false ? "font-medium text-red-800" : "font-medium"}>
          {estado?.mensaje}
        </p>
      </div>
    </form>
  );
}

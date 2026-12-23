"use client";

import { useActionState } from "react";
import type { Ajustes } from "@/lib/ajustes";
import { Desplegable } from "../Desplegable";
import { ayuda, barraGuardar, botonPrincipal, campo, tarjeta } from "../estilos";
import { guardarAjustesAccion, type EstadoAjustes } from "./acciones";

const LEGALES = [
  { id: "legalNombre", etiqueta: "Nombre y apellido", texto: "Quien vende, como figura en el DNI." },
  { id: "legalCuit", etiqueta: "CUIT o CUIL", texto: "11 números." },
  {
    id: "legalDomicilio",
    etiqueta: "Domicilio para reclamos",
    texto: "Lo va a ver todo el mundo: no pongas la dirección de tu casa sin consultarlo antes. Si queda vacío, se muestra «Bahía Blanca, Argentina».",
  },
  { id: "legalEmail", etiqueta: "Email para consultas", texto: "Lo va a ver todo el mundo." },
  { id: "legalHorario", etiqueta: "Horario de atención", texto: "Por ejemplo: lunes a viernes de 9 a 17." },
] as const;

export function FormAjustes({ ajustes }: { ajustes: Ajustes }) {
  const { whatsapp, alias, titular, cbu, paypal } = ajustes;
  const [estado, accion, guardando] = useActionState<EstadoAjustes, FormData>(guardarAjustesAccion, null);
  // El domicilio puede quedar vacío a propósito.
  const faltanLegales = LEGALES.some(({ id }) => id !== "legalDomicilio" && !ajustes[id]);

  return (
    <form action={accion} className="mt-5 space-y-3">
      <div className={tarjeta}>
        <label htmlFor="whatsapp" className="block text-xl font-semibold">
          Número de WhatsApp
        </label>
        <p id="ayuda-whatsapp" className={ayuda}>
          Con código de país. Es el que abren los botones de WhatsApp del sitio.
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
          className={campo}
        />
      </div>

      <Desplegable titulo="Datos para transferencias" resumen={alias || cbu ? alias || "CBU cargado" : "Falta cargar"} falta={!alias && !cbu}>
        <p className={ayuda}>Es lo que ve la clienta al pagar por transferencia. Con el alias y el titular alcanza.</p>
        <div className="mt-4 space-y-4">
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
        </div>
      </Desplegable>

      <Desplegable titulo="PayPal" resumen={paypal || "Sin link: no se ofrece"}>
        <label htmlFor="paypal" className="block font-medium">
          Tu link de PayPal
        </label>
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
        <p id="ayuda-paypal" className={`mt-2 ${ayuda}`}>
          Por ejemplo, paypal.me/tunombre. Lo encontrás entrando a paypal.me con tu cuenta. El sitio le agrega el monto de
          cada compra. Si lo dejás vacío, no se ofrece PayPal.
        </p>
      </Desplegable>

      <Desplegable titulo="Datos de quien vende" resumen={faltanLegales ? "Falta completar" : "Cargados"} falta={faltanLegales}>
        <p className={ayuda}>Se ven en los términos y en la política de privacidad. La ley pide que quien vende se identifique.</p>
        <div className="mt-4 space-y-4">
          {LEGALES.map(({ id, etiqueta, texto }) => (
            <div key={id}>
              <label htmlFor={id} className="block font-medium">
                {etiqueta}
              </label>
              <p id={`ayuda-${id}`} className={ayuda}>
                {texto}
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
        </div>
      </Desplegable>

      <div className={`${barraGuardar} bg-hilo`}>
        <button
          type="submit"
          disabled={guardando}
          className={botonPrincipal}
        >
          {guardando ? "Guardando…" : "Guardar ajustes"}
        </button>
        <p role="status" className={"font-medium " + (estado?.ok === false ? "text-red-800" : "text-green-800")}>
          {estado?.mensaje}
        </p>
      </div>
    </form>
  );
}

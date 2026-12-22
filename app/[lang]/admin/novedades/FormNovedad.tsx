"use client";

import { useActionState, useState } from "react";
import { areaTexto, botonPrincipal, campo } from "../patrones/Formularios";
import { accionNovedad, type EstadoNovedad } from "./acciones";

const VACIO = { asunto_es: "", mensaje_es: "", asunto_en: "", mensaje_en: "", asunto_it: "", mensaje_it: "" };
type Campo = keyof typeof VACIO;

export function FormNovedad({ total }: { total: number }) {
  // Los textos viven en el estado para que no se borren al mandar una prueba.
  const [textos, setTextos] = useState(VACIO);
  // Identifica este envío: si llega dos veces, el servidor manda uno solo.
  const [clave, setClave] = useState("");
  const [estado, accion, enviando] = useActionState<EstadoNovedad, FormData>(async (previo, datos) => {
    const r = await accionNovedad(previo, datos);
    if (r?.enviada) {
      setClave("");
      if (r.ok) setTextos(VACIO);
    }
    return r;
  }, null);

  const poner = (nombre: Campo, valor: string) => {
    setTextos((t) => ({ ...t, [nombre]: valor }));
    if (!clave) setClave(crypto.randomUUID());
  };

  const campos = (idioma: "es" | "en" | "it", nombre: string) => (
    <div className="space-y-4">
      <div>
        <label htmlFor={`asunto_${idioma}`} className="block font-medium">
          Asunto{nombre}
        </label>
        <input
          id={`asunto_${idioma}`}
          name={`asunto_${idioma}`}
          required={idioma === "es"}
          maxLength={150}
          placeholder={idioma === "es" ? "Por ejemplo: Nuevo patrón de bolso de totora" : undefined}
          value={textos[`asunto_${idioma}`]}
          onChange={(e) => poner(`asunto_${idioma}`, e.target.value)}
          className={campo}
        />
      </div>
      <div>
        <label htmlFor={`mensaje_${idioma}`} className="block font-medium">
          Mensaje{nombre}
        </label>
        <textarea
          id={`mensaje_${idioma}`}
          name={`mensaje_${idioma}`}
          required={idioma === "es"}
          maxLength={10000}
          value={textos[`mensaje_${idioma}`]}
          onChange={(e) => poner(`mensaje_${idioma}`, e.target.value)}
          className={areaTexto + " min-h-48"}
        />
      </div>
    </div>
  );

  return (
    <form action={accion} className="mt-6 max-w-2xl space-y-6">
      <input type="hidden" name="clave" value={clave} />
      {campos("es", "")}
      <p className="text-chocolate-suave">
        Dejá un renglón vacío para separar párrafos. Si pegás un link, se va a poder tocar.
      </p>
      <details className="rounded-lg border-2 border-crema bg-white px-4 py-3">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium">Inglés e italiano (opcional)</summary>
        <p className="mt-2 text-chocolate-suave">Si no los completás, a esas personas les llega el texto en español.</p>
        <div className="mt-4 space-y-6">
          {campos("en", " en inglés")}
          {campos("it", " en italiano")}
        </div>
      </details>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          name="que"
          value="prueba"
          disabled={enviando}
          className="min-h-12 rounded-full border-2 border-chocolate px-6 text-lg font-medium hover:bg-rubor disabled:opacity-60"
        >
          Mandarme una prueba
        </button>
        <button
          type="submit"
          name="que"
          value="enviar"
          disabled={enviando || total === 0}
          onClick={(e) => {
            const a = total === 1 ? "1 persona" : `${total} personas`;
            if (!window.confirm(`¿Enviar esta novedad a ${a}? Una vez enviada no se puede deshacer.`)) e.preventDefault();
          }}
          className={botonPrincipal}
        >
          {enviando ? "Enviando…" : "Enviar a todas"}
        </button>
      </div>
      <p role="status" className={"font-medium " + (estado?.ok === false ? "text-red-800" : "")}>
        {estado?.mensaje}
      </p>
    </form>
  );
}

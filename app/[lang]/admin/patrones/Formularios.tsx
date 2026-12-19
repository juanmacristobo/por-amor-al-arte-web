"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { agregarBloque, cambiarEstado, crearPatron, guardarPatron, type Estado } from "./acciones";
import { cambiarEstadoCurso, crearCurso, guardarCurso } from "../cursos/acciones";

// Los mismos formularios sirven para patrones y para cursos (prop `curso`).

export const campo =
  "mt-2 min-h-12 w-full rounded-lg border-2 border-chocolate/40 bg-white px-4 text-base focus:border-chocolate";
export const areaTexto =
  "mt-2 min-h-32 w-full rounded-lg border-2 border-chocolate/40 bg-white px-4 py-3 text-base focus:border-chocolate";
export const botonPrincipal =
  "min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave disabled:opacity-60";

export function Mensaje({ estado }: { estado: Estado }) {
  return (
    <p role="status" className={estado?.ok === false ? "font-medium text-red-800" : "font-medium"}>
      {estado?.mensaje}
    </p>
  );
}

const NOMBRES_IDIOMA = { es: "Español", en: "Inglés", it: "Italiano" } as const;
type Idioma = keyof typeof NOMBRES_IDIOMA;

// ---------- Nuevo patrón ----------

export function FormNuevoPatron({ idioma, curso = false }: { idioma: string; curso?: boolean }) {
  const [estado, accion, guardando] = useActionState<Estado, FormData>(curso ? crearCurso : crearPatron, null);
  return (
    <form action={accion} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <input type="hidden" name="idioma" value={idioma} />
      <div className="flex-1">
        <label htmlFor="titulo" className="block font-medium">
          Nombre del {curso ? "curso" : "patrón"}
        </label>
        <input id="titulo" name="titulo" required maxLength={120} placeholder={curso ? "Por ejemplo: Crochet desde cero" : "Por ejemplo: Bolso de totora"} className={campo} />
      </div>
      <button type="submit" disabled={guardando} className={botonPrincipal}>
        {guardando ? "Creando…" : curso ? "Crear curso" : "Crear patrón"}
      </button>
      <Mensaje estado={estado} />
    </form>
  );
}

// ---------- Datos y textos ----------

type ValoresPatron = {
  id: number;
  slug: string;
  gratis: boolean;
  precioArs: string;
  precioUsd: string;
  dificultad: string;
  categoria: string;
  materiales: string;
  aguja: string;
  medidas: string;
  textos: Partial<Record<Idioma, { titulo: string; descripcion: string }>>;
};

export function FormPatron({ valores, curso = false }: { valores: ValoresPatron; curso?: boolean }) {
  const [estado, accion, guardando] = useActionState<Estado, FormData>(curso ? guardarCurso : guardarPatron, null);
  const [gratis, setGratis] = useState(valores.gratis);

  const textosIdioma = (idioma: Idioma, obligatorio: boolean) => (
    <div className="space-y-4">
      <div>
        <label htmlFor={`titulo_${idioma}`} className="block font-medium">
          Nombre {obligatorio ? "" : `en ${NOMBRES_IDIOMA[idioma].toLowerCase()}`}
        </label>
        <input
          id={`titulo_${idioma}`}
          name={`titulo_${idioma}`}
          required={obligatorio}
          maxLength={120}
          defaultValue={valores.textos[idioma]?.titulo ?? ""}
          className={campo}
        />
      </div>
      <div>
        <label htmlFor={`descripcion_${idioma}`} className="block font-medium">
          Descripción {obligatorio ? "" : `en ${NOMBRES_IDIOMA[idioma].toLowerCase()}`}
        </label>
        <textarea
          id={`descripcion_${idioma}`}
          name={`descripcion_${idioma}`}
          defaultValue={valores.textos[idioma]?.descripcion ?? ""}
          className={areaTexto}
        />
      </div>
    </div>
  );

  return (
    <form action={accion} className="space-y-6">
      <input type="hidden" name="id" value={valores.id} />

      {textosIdioma("es", true)}

      <details className="rounded-lg border-2 border-crema bg-white px-4 py-3">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium">
          Inglés e italiano (opcional)
        </summary>
        <p className="mt-2 text-chocolate-suave">
          Si no los completás, en esos idiomas se muestra el texto en español. Más adelante va a haber un botón para
          traducir solo.
        </p>
        <div className="mt-4 space-y-6">
          {textosIdioma("en", false)}
          {textosIdioma("it", false)}
        </div>
      </details>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-3 text-xl font-semibold">Precio</legend>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 sm:col-span-2">
          <input
            type="checkbox"
            name="gratis"
            checked={gratis}
            onChange={(e) => setGratis(e.target.checked)}
            className="size-6 accent-chocolate"
          />
          <span className="font-medium">Es gratis</span>
        </label>
        {!gratis && (
          <>
            <div>
              <label htmlFor="precio_ars" className="block font-medium">
                Precio en pesos
              </label>
              <input id="precio_ars" name="precio_ars" inputMode="decimal" placeholder="9500" defaultValue={valores.precioArs} className={campo} />
            </div>
            <div>
              <label htmlFor="precio_usd" className="block font-medium">
                Precio en dólares
              </label>
              <input id="precio_usd" name="precio_usd" inputMode="decimal" placeholder="10" defaultValue={valores.precioUsd} className={campo} />
            </div>
          </>
        )}
        {gratis && (
          <>
            <input type="hidden" name="precio_ars" value={valores.precioArs} />
            <input type="hidden" name="precio_usd" value={valores.precioUsd} />
          </>
        )}
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-3 text-xl font-semibold">Datos del {curso ? "curso" : "patrón"}</legend>
        <div>
          <label htmlFor="dificultad" className="block font-medium">
            Dificultad
          </label>
          <select id="dificultad" name="dificultad" defaultValue={valores.dificultad} className={campo}>
            <option value="">Sin indicar</option>
            <option value="inicial">Inicial</option>
            <option value="intermedio">Intermedio</option>
            <option value="avanzado">Avanzado</option>
          </select>
        </div>
        <div>
          <label htmlFor="categoria" className="block font-medium">
            Categoría
          </label>
          <input id="categoria" name="categoria" maxLength={60} placeholder={curso ? "Básicos, técnicas…" : "Bolsos, amigurumis…"} defaultValue={valores.categoria} className={campo} />
        </div>
        {!curso && (
          <>
        <div>
          <label htmlFor="aguja" className="block font-medium">
            Aguja
          </label>
          <input id="aguja" name="aguja" maxLength={100} placeholder="4 mm" defaultValue={valores.aguja} className={campo} />
        </div>
        <div>
          <label htmlFor="medidas" className="block font-medium">
            Medidas
          </label>
          <input id="medidas" name="medidas" maxLength={300} placeholder="30 x 25 cm" defaultValue={valores.medidas} className={campo} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="materiales" className="block font-medium">
            Materiales
          </label>
          <textarea id="materiales" name="materiales" maxLength={1000} defaultValue={valores.materiales} className={areaTexto} />
        </div>
          </>
        )}
      </fieldset>

      <details className="rounded-lg border-2 border-crema bg-white px-4 py-3">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium">Dirección de la página (avanzado)</summary>
        <p className="mt-2 text-chocolate-suave">
          Es la parte final del link del {curso ? "curso" : "patrón"}. Se arma sola con el nombre; cambiala solo si hace falta.
        </p>
        <input id="slug" name="slug" aria-label="Dirección de la página" maxLength={80} defaultValue={valores.slug} className={campo} />
      </details>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-crema bg-hilo/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:mx-0 sm:rounded-lg">
        <button type="submit" disabled={guardando} className={botonPrincipal}>
          {guardando ? "Guardando…" : "Guardar cambios"}
        </button>
        <Mensaje estado={estado} />
      </div>
    </form>
  );
}

// ---------- Publicar / ocultar ----------

export function BotonPublicar({ id, publicado, curso = false }: { id: number; publicado: boolean; curso?: boolean }) {
  const [estado, accion, guardando] = useActionState<Estado, FormData>(curso ? cambiarEstadoCurso : cambiarEstado, null);
  return (
    <form action={accion} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={guardando}
        className={
          publicado
            ? "min-h-12 rounded-full border-2 border-chocolate bg-white px-6 font-medium hover:bg-rubor disabled:opacity-60"
            : botonPrincipal
        }
      >
        {guardando ? "Un momento…" : publicado ? "Ocultar del sitio" : "Publicar"}
      </button>
      <Mensaje estado={estado} />
    </form>
  );
}

// ---------- Material extra ----------

export function FormBloque({ id }: { id: number }) {
  const [estado, accion, guardando] = useActionState<Estado, FormData>(agregarBloque, null);
  const [tipo, setTipo] = useState<"video" | "link" | "texto">("video");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado?.ok) form.current?.reset();
  }, [estado]);

  const tipos = [
    { valor: "video", texto: "Video de YouTube" },
    { valor: "link", texto: "Link" },
    { valor: "texto", texto: "Texto" },
  ] as const;

  return (
    <form ref={form} action={accion} className="space-y-5">
      <input type="hidden" name="id" value={id} />
      <fieldset>
        <legend className="font-medium">¿Qué querés agregar?</legend>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          {tipos.map((t) => (
            <label
              key={t.valor}
              className="flex min-h-12 flex-1 cursor-pointer items-center gap-3 rounded-lg border-2 border-chocolate/40 bg-white px-4 has-checked:border-chocolate has-checked:bg-rubor"
            >
              <input
                type="radio"
                name="tipo"
                value={t.valor}
                checked={tipo === t.valor}
                onChange={() => setTipo(t.valor)}
                className="size-5 accent-chocolate"
              />
              {t.texto}
            </label>
          ))}
        </div>
      </fieldset>

      {tipo !== "texto" && (
        <div>
          <label htmlFor="valor" className="block font-medium">
            {tipo === "video" ? "Link del video de YouTube" : "Link"}
          </label>
          <input id="valor" name="valor" type="url" inputMode="url" required placeholder="https://" className={campo} />
        </div>
      )}

      <div>
        <label htmlFor="b_titulo_es" className="block font-medium">
          Título {tipo === "link" ? "" : <span className="font-normal text-chocolate-suave">(opcional)</span>}
        </label>
        <input id="b_titulo_es" name="titulo_es" maxLength={150} required={tipo === "link"} className={campo} />
      </div>

      {tipo === "texto" && (
        <div>
          <label htmlFor="b_contenido_es" className="block font-medium">
            Texto
          </label>
          <textarea id="b_contenido_es" name="contenido_es" required className={areaTexto} />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={guardando} className={botonPrincipal}>
          {guardando ? "Agregando…" : "Agregar"}
        </button>
        <Mensaje estado={estado} />
      </div>
    </form>
  );
}

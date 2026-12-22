"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";

export type ItemProducto = {
  id: number;
  titulo: string | null;
  estado: "borrador" | "publicado";
  gratis: boolean;
  /** Ya formateado en el servidor. Vacío si todavía no tiene precio. */
  precio: string;
  portada: string | null;
  href: string;
};

type Filtro = "todos" | ItemProducto["estado"];
type Orden = "nuevos" | "viejos" | "az" | "za";

const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: "todos", texto: "Todos" },
  { valor: "publicado", texto: "Publicados" },
  { valor: "borrador", texto: "Borradores" },
];

// Los mismos colores que en Pagos, y siempre con la palabra: no hay que adivinar por el color.
const ESTADO = {
  publicado: { texto: "Publicado", etiqueta: "bg-green-700 text-white" },
  borrador: { texto: "Borrador", etiqueta: "bg-amber-300 text-chocolate" },
} as const;

const campo =
  "mt-2 min-h-12 w-full rounded-lg border-2 border-chocolate/40 bg-white px-4 text-base focus:border-chocolate";

const nombre = (p: ItemProducto) => p.titulo ?? "Sin nombre";

// Separa cada letra de su acento (NFD) y borra los acentos: «Otoño» y «otono» quedan iguales.
const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

const compararNombres = (a: ItemProducto, b: ItemProducto) =>
  nombre(a).localeCompare(nombre(b), "es", { sensitivity: "base", numeric: true });

const COMPARAR: Record<Orden, (a: ItemProducto, b: ItemProducto) => number> = {
  nuevos: (a, b) => b.id - a.id,
  viejos: (a, b) => a.id - b.id,
  az: (a, b) => compararNombres(a, b) || b.id - a.id,
  za: (a, b) => compararNombres(b, a) || b.id - a.id,
};

function filtrarYOrdenar(items: ItemProducto[], busqueda: string, filtro: Filtro, orden: Orden) {
  const buscado = normalizar(busqueda);
  // `filter` devuelve un array nuevo, así que `sort` no toca el que llegó del servidor.
  return items
    .filter((p) => (filtro === "todos" || p.estado === filtro) && normalizar(nombre(p)).includes(buscado))
    .sort(COMPARAR[orden]);
}

function mensajeVacio(busqueda: string, filtro: Filtro) {
  const buscado = busqueda.trim();
  const grupo = filtro === "publicado" ? "publicados" : "borradores";
  if (!buscado) return `No hay ${grupo}.`;
  return filtro === "todos"
    ? `Ningún nombre contiene «${buscado}».`
    : `Ningún nombre contiene «${buscado}» entre los ${grupo}.`;
}

export function ListaProductos({ items }: { items: ItemProducto[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [orden, setOrden] = useState<Orden>("nuevos");
  const id = useId();
  const conteo = useRef<HTMLParagraphElement>(null);

  const visibles = useMemo(() => filtrarYOrdenar(items, busqueda, filtro, orden), [items, busqueda, filtro, orden]);
  const cantidad = (f: Filtro) => (f === "todos" ? items.length : items.filter((p) => p.estado === f).length);

  function limpiar() {
    setBusqueda("");
    setFiltro("todos");
    // El botón desaparece al tocarlo: el foco pasa al conteo para que no se pierda.
    conteo.current?.focus();
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_15rem]">
        <div>
          <label htmlFor={`${id}-buscar`} className="block font-medium">
            Buscar por nombre
          </label>
          <input
            id={`${id}-buscar`}
            type="search"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            enterKeyHint="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className={campo}
          />
        </div>
        <div>
          <label htmlFor={`${id}-orden`} className="block font-medium">
            Ordenar
          </label>
          <select
            id={`${id}-orden`}
            value={orden}
            onChange={(e) => setOrden(e.target.value as Orden)}
            className={campo}
          >
            <option value="nuevos">Más nuevos primero</option>
            <option value="viejos">Más viejos primero</option>
            <option value="az">Nombre A a Z</option>
            <option value="za">Nombre Z a A</option>
          </select>
        </div>
      </div>

      <div role="group" aria-label="Filtrar por estado" className="mt-4 flex flex-wrap gap-2">
        {FILTROS.map(({ valor, texto }) => (
          <button
            key={valor}
            type="button"
            aria-pressed={filtro === valor}
            onClick={() => setFiltro(valor)}
            className={`min-h-11 rounded-full border-2 px-4 font-medium ${
              filtro === valor
                ? "border-chocolate bg-chocolate text-hilo"
                : "border-chocolate/40 bg-white hover:border-chocolate hover:bg-rubor"
            }`}
          >
            {texto} ({cantidad(valor)})
          </button>
        ))}
      </div>

      <p ref={conteo} role="status" tabIndex={-1} className="mt-4 text-chocolate-suave">
        Mostrando {visibles.length} de {items.length}
      </p>

      {visibles.length === 0 ? (
        <div className="mt-3 rounded-lg border-2 border-dashed border-chocolate/30 px-5 py-4">
          <p className="break-words">{mensajeVacio(busqueda, filtro)}</p>
          <button
            type="button"
            onClick={limpiar}
            className="mt-3 min-h-12 rounded-full border-2 border-chocolate px-6 text-lg font-medium hover:bg-rubor"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visibles.map((p) => (
            <li key={p.id}>
              <Link
                href={p.href}
                className="flex min-h-24 items-center gap-4 rounded-lg border-2 border-crema bg-white p-3 hover:border-rosa"
              >
                {p.portada ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.portada} alt="" className="aspect-[4/5] w-16 shrink-0 rounded-md object-cover" />
                ) : (
                  <span className="aspect-[4/5] w-16 shrink-0 rounded-md bg-crema" aria-hidden="true" />
                )}
                <span className="min-w-0">
                  <span className="block truncate text-lg font-semibold">{nombre(p)}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className={`rounded-full px-3 py-0.5 text-base font-semibold ${ESTADO[p.estado].etiqueta}`}>
                      {ESTADO[p.estado].texto}
                    </span>{" "}
                    <span className="text-chocolate-suave">{p.gratis ? "Gratis" : p.precio || "Sin precio"}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Estilos compartidos del panel, para que lo mismo se vea igual en todas las pantallas.
// Este archivo no tiene "use client": lo usan las páginas y también los formularios.

// Cada sección tiene su color, el mismo en el menú, en el inicio y arriba de la página: se reconoce sin leer.
export const FONDO = {
  inicio: "bg-rubor",
  pagos: "bg-arena",
  horarios: "bg-salvia",
  patrones: "bg-rosa",
  cursos: "bg-lino",
  ajustes: "bg-crudo",
} as const;
export type Seccion = keyof typeof FONDO;

/** El ancho del contenido, abajo del bloque del título. */
export const contenido = "mx-auto max-w-4xl px-4 pt-6 sm:px-6 sm:pt-8";
/** Títulos adentro de una página. La manuscrita va solo en títulos: nunca en formularios, precios ni emails. */
export const titulo2 = "letra text-4xl";

export const campo =
  "mt-1.5 min-h-12 w-full rounded-md border-2 border-oliva bg-white px-3 text-lg focus:border-musgo";
export const areaTexto =
  "mt-1.5 min-h-32 w-full rounded-md border-2 border-oliva bg-white px-3 py-2.5 text-lg focus:border-musgo";
export const ayuda = "text-[1.0625rem] leading-snug text-musgo-suave";
/** Opciones para elegir una sola (radio), con toda la caja tocable. */
export const opcion =
  "flex min-h-12 flex-1 cursor-pointer items-center gap-3 rounded-md border-2 border-oliva bg-white px-4 has-checked:border-oliva-hondo has-checked:bg-salvia";

// Los "!" hacen falta porque globals.css pone "font: inherit" en los botones.
// Tres niveles de botón: el que se usa casi siempre, el alternativo y los de texto (ordenar, ocultar).
export const botonPrincipal =
  "min-h-12 rounded-full bg-oliva-hondo px-6 text-lg font-semibold! text-hilo hover:bg-musgo disabled:opacity-60";
export const botonSecundario =
  "min-h-12 rounded-full border-2 border-oliva-hondo bg-white px-5 text-lg font-medium! hover:bg-salvia disabled:opacity-60";
export const botonTexto =
  "inline-flex min-h-11 items-center rounded-full px-3 font-medium! underline decoration-cuarzo decoration-2 underline-offset-4 hover:bg-white";

export const tarjeta = "bg-lino px-4 py-4 sm:px-5";
export const vacio = "bg-lino px-4 py-5 sm:px-5";
/** Líneas finitas entre los renglones de una lista. */
export const renglones = "divide-y-2 divide-crudo";

// La barra de Guardar queda a la vista mientras se completa un formulario largo.
export const barraGuardar =
  "sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t-2 border-crudo px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-mx-5 sm:px-5";

// Los mismos colores que en Pagos, y siempre con la palabra: no hay que adivinar por el color.
export const PUBLICACION = {
  publicado: { texto: "Publicado", etiqueta: "bg-green-700 text-white", fondo: "bg-green-100" },
  borrador: { texto: "Borrador", etiqueta: "bg-amber-300 text-musgo", fondo: "bg-amber-100" },
} as const;

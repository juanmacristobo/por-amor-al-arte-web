// Estilos compartidos del panel, para que lo mismo se vea igual en todas las pantallas.
// Este archivo no tiene "use client": lo usan las páginas y también los formularios.

export const campo =
  "mt-1.5 min-h-12 w-full rounded-lg border-2 border-oliva-hondo/40 bg-white px-3 text-base focus:border-oliva-hondo";
export const areaTexto =
  "mt-1.5 min-h-32 w-full rounded-lg border-2 border-oliva-hondo/40 bg-white px-3 py-3 text-base focus:border-oliva-hondo";
export const ayuda = "text-base text-musgo-suave";

// Los "!" hacen falta porque globals.css pone "font: inherit" en los botones.
// Tres niveles de botón: el que se usa casi siempre, el alternativo y los de texto (ordenar, ocultar).
export const botonPrincipal =
  "min-h-12 rounded-full bg-oliva-hondo px-6 font-semibold! text-hilo hover:bg-musgo disabled:opacity-60";
export const botonSecundario =
  "min-h-12 rounded-full border-2 border-oliva-hondo bg-white px-5 font-medium! hover:bg-rubor disabled:opacity-60";
export const botonTexto =
  "inline-flex min-h-11 items-center rounded-full px-3 font-medium! underline decoration-musgo/40 underline-offset-4 hover:bg-rubor";

export const volver = "inline-flex min-h-11 items-center font-medium underline decoration-musgo/40 underline-offset-4";
export const tarjeta = "rounded-lg border-2 border-lino bg-white px-4 py-4 sm:px-5";
export const vacio = "rounded-lg border-2 border-dashed border-oliva-hondo/30 px-4 py-4";

// La barra de Guardar queda a la vista mientras se completa un formulario largo.
export const barraGuardar =
  "sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t-2 border-lino px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-mx-5 sm:px-5";

// Los mismos colores que en Pagos, y siempre con la palabra: no hay que adivinar por el color.
export const PUBLICACION = {
  publicado: { texto: "Publicado", etiqueta: "bg-green-700 text-white", caja: "border-green-600 bg-green-50" },
  borrador: { texto: "Borrador", etiqueta: "bg-amber-300 text-musgo", caja: "border-amber-400 bg-amber-50" },
} as const;

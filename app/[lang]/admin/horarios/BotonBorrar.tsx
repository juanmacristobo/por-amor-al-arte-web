"use client";

// Pide confirmación antes de borrar: en el celular es fácil tocar sin querer.
export function BotonBorrar({ descripcion }: { descripcion: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(`¿Borrar el horario del ${descripcion}? No se puede deshacer.`)) e.preventDefault();
      }}
      className="min-h-11 rounded-full px-4 font-medium text-red-800 underline underline-offset-4 hover:bg-rubor"
    >
      Borrar
    </button>
  );
}

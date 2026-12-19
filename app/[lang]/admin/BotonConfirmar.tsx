"use client";

// Botón de envío que pide confirmación antes (para borrar y otras acciones sin vuelta atrás).
export function BotonConfirmar({
  pregunta,
  children,
  peligro = true,
}: {
  pregunta: string;
  children: React.ReactNode;
  peligro?: boolean;
}) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(pregunta)) e.preventDefault();
      }}
      className={
        "min-h-11 rounded-full px-4 font-medium underline underline-offset-4 hover:bg-rubor " +
        (peligro ? "text-red-800" : "")
      }
    >
      {children}
    </button>
  );
}

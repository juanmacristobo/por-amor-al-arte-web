"use client";

// Botón de envío que pide confirmación antes (para borrar y otras acciones sin vuelta atrás).
export function BotonConfirmar({
  pregunta,
  children,
  peligro = true,
  borde = false,
}: {
  pregunta: string;
  children: React.ReactNode;
  peligro?: boolean;
  /** Con borde se ve como un botón; sin borde, como un link. */
  borde?: boolean;
}) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(pregunta)) e.preventDefault();
      }}
      className={
        "min-h-11 rounded-full font-medium! hover:bg-rubor " +
        (borde ? "border-2 border-current bg-white px-5 " : "px-3 underline decoration-current/40 underline-offset-4 ") +
        (peligro ? "text-red-800" : "")
      }
    >
      {children}
    </button>
  );
}

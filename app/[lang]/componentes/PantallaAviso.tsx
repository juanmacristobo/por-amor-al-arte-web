type Props = {
  titulo: string;
  texto: string;
  dibujo?: React.ReactNode;
  /** Botones o links: qué puede hacer desde acá. */
  children: React.ReactNode;
};

export const botonPrincipal =
  "inline-flex min-h-12 items-center rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave";
export const botonSecundario =
  "inline-flex min-h-12 items-center rounded-full border-2 border-chocolate px-6 text-lg font-medium hover:bg-rubor";

// Página corta para cuando algo no está o falló: qué pasó y cómo seguir.
// La usan los not-found.tsx (servidor) y los error.tsx (navegador), así que no importa nada.
export function PantallaAviso({ titulo, texto, dibujo, children }: Props) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      {dibujo}
      <h1 className="text-4xl leading-tight font-medium text-balance">{titulo}</h1>
      <p className="mt-4 max-w-[34rem] text-pretty">{texto}</p>
      <div className="mt-8 flex flex-wrap gap-3">{children}</div>
    </main>
  );
}

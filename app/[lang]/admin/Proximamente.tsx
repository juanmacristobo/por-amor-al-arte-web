// Sección del panel que todavía no está construida.
export function Proximamente({ titulo, texto, etapa }: { titulo: string; texto: string; etapa: number }) {
  return (
    <section>
      <h1 className="text-3xl font-semibold">{titulo}</h1>
      <p className="mt-3 max-w-prose">{texto}</p>
      <p className="mt-6 inline-block rounded-lg bg-crema px-4 py-3 text-chocolate-suave">
        Esta sección llega en la Etapa {etapa}.
      </p>
    </section>
  );
}

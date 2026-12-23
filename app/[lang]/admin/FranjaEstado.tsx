// La franja de color de arriba de una compra, un patrón o un curso: en qué estado está y qué significa.
export function FranjaEstado({ texto, detalle, className }: { texto: string; detalle: string; className: string }) {
  return (
    <p className={`flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-2 sm:px-5 ${className}`}>
      <span className="text-xl font-bold">{texto}</span>
      <span className="font-medium">{detalle}</span>
    </p>
  );
}

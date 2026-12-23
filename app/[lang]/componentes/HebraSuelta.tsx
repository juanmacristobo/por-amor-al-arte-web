// Una cadeneta de crochet que se desteje: los puntos van en fila y al final
// la hebra queda suelta. Es el dibujo de la página "no existe".
const PUNTOS = [0, 1, 2, 3, 4, 5, 6];

export function HebraSuelta({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 96"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Cada punto es una "V" acostada: dos gotas que se juntan en la punta. */}
      {PUNTOS.map((n) => (
        <g key={n} transform={`translate(${6 + n * 25} 40)`} className="fill-rosa stroke-chocolate" strokeWidth="1.8">
          <path d="M34 0C27 -13 13 -19 3 -15C-2 -12 0 -6 6 -5C16 -4 25 -3 34 0Z" />
          <path d="M34 0C27 13 13 19 3 15C-2 12 0 6 6 5C16 4 25 3 34 0Z" />
        </g>
      ))}
      {/* La hebra suelta: el mismo trazo dos veces, chocolate abajo y rosa encima, para que tenga borde. */}
      {["stroke-chocolate", "stroke-rosa"].map((color, i) => (
        <path
          key={color}
          d="M188 40C204 24 226 18 238 32C250 47 236 66 222 58C208 49 226 26 256 30C292 35 290 74 322 74C350 74 350 44 374 46C390 47 396 60 410 56"
          className={color}
          strokeWidth={i === 0 ? 8 : 4.6}
        />
      ))}
    </svg>
  );
}

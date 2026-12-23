// El fondo de los bloques rosados: manchas de color y hebras sueltas, como en las placas
// que publica en Instagram. Va adentro de un bloque con `relative overflow-hidden`.
const FONDOS = {
  // Las hebras van arriba y abajo: en el medio está el texto y no lo pueden cruzar.
  portada: {
    manchas: [
      "M0 0H330C300 70 214 66 150 104S70 204 0 196Z",
      "M800 600H250C330 548 430 588 520 528S640 372 800 392Z",
    ],
    hebras: [
      "M-10 158C36 128 60 40 118 34S176 104 132 108 92 42 186 30 340 62 392 -10",
      "M290 610C330 536 440 552 530 560S694 566 696 520 634 484 628 522 706 596 810 478",
    ],
  },
  beneficios: {
    manchas: [
      "M800 0H452C478 74 566 58 636 92S736 186 800 168Z",
      "M0 600V430C74 404 128 452 196 470S330 500 352 600Z",
    ],
    hebras: [
      "M-10 128C36 60 88 26 130 56S172 132 130 130 88 70 160 42 340 8 480 36 690 96 810 48",
      "M-10 548C90 500 180 578 300 560S500 520 600 556 740 590 810 508",
    ],
  },
};

export function Ondas({ fondo }: { fondo: keyof typeof FONDOS }) {
  const { manchas, hebras } = FONDOS[fondo];
  return (
    <svg viewBox="0 0 800 600" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
      {manchas.map((d) => (
        <path key={d} d={d} className="fill-rosa/55" />
      ))}
      {hebras.map((d) => (
        <path key={d} d={d} fill="none" vectorEffect="non-scaling-stroke" strokeWidth="2.5" strokeLinecap="round" className="stroke-hilo" />
      ))}
    </svg>
  );
}

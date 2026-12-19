import { useId } from "react";

// Silueta del marco del logo: esquinas con muesca hacia adentro y un lóbulo
// en el medio de cada lado. Dibujada en un lienzo de 400 x 500 (proporción 4:5,
// la misma de la foto de los granny squares), así nunca se deforma.
const SILUETA =
  "M200,6 C228,6 236,28 262,28 L330,28 C330,51 349,70 372,70 L372,200 " +
  "C372,226 394,232 394,250 C394,268 372,274 372,300 L372,430 " +
  "C349,430 330,449 330,472 L262,472 C236,472 228,494 200,494 " +
  "C172,494 164,472 138,472 L70,472 C70,449 51,430 28,430 L28,300 " +
  "C28,274 6,268 6,250 C6,232 28,226 28,200 L28,70 C51,70 70,51 70,28 " +
  "L138,28 C164,28 172,6 200,6 Z";

type Props = { src: string; alt: string; className?: string };

/**
 * Foto recortada con la forma del marco del logo, con el borde chocolate
 * y la "puntada" (línea de puntos) por dentro, como en el logo.
 */
export function MarcoVintage({ src, alt, className }: Props) {
  const id = useId().replace(/:/g, "");
  const recorte = `marco-${id}`;

  return (
    <svg viewBox="0 0 400 500" role="img" aria-label={alt} className={className}>
      <defs>
        <clipPath id={recorte}>
          <path d={SILUETA} />
        </clipPath>
      </defs>
      <path d={SILUETA} fill="var(--color-rosa-suave)" />
      <image
        href={src}
        width="400"
        height="500"
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${recorte})`}
      />
      <path
        d={SILUETA}
        fill="none"
        stroke="var(--color-hilo)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="0 9"
        transform="translate(200 250) scale(0.93) translate(-200 -250)"
      />
      <path d={SILUETA} fill="none" stroke="var(--color-chocolate)" strokeWidth="2.5" />
    </svg>
  );
}

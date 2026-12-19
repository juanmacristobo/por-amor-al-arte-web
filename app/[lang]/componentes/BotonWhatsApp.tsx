import { enlaceWhatsApp } from "@/lib/config";

type Props = { numero: string; etiqueta: string; mensaje: string };

// Botón flotante para escribirle a María Silvina. Respeta la zona segura del iPhone.
export function BotonWhatsApp({ numero, etiqueta, mensaje }: Props) {
  return (
    <a
      href={enlaceWhatsApp(numero, mensaje)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={etiqueta}
      className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex min-h-14 items-center gap-2 rounded-full bg-chocolate px-4 text-hilo shadow-[0_2px_0_var(--color-rosa)] hover:bg-chocolate-suave"
    >
      {/* Globo de charla (dibujo propio, no el logo de WhatsApp) */}
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 fill-none stroke-current" strokeWidth="1.8">
        <path
          strokeLinejoin="round"
          d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.6 0 2.3 1.1 4.3 2.9 5.7L5.6 20.5l4-1.9c.8.2 1.6.3 2.4.3 4.7 0 8.5-3.4 8.5-7.6S16.7 3.5 12 3.5Z"
        />
        <path strokeLinecap="round" d="M8.5 11.2h.01M12 11.2h.01M15.5 11.2h.01" strokeWidth="2.6" />
      </svg>
      <span className="hidden font-medium sm:inline">WhatsApp</span>
    </a>
  );
}

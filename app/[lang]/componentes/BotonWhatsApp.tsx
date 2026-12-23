import { enlaceWhatsApp } from "@/lib/config";
import { LogoRed } from "./iconos";

type Props = { numero: string; etiqueta: string; mensaje: string };

// Botón flotante para escribirle a María Silvina. Respeta la zona segura del iPhone.
export function BotonWhatsApp({ numero, etiqueta, mensaje }: Props) {
  return (
    <a
      href={enlaceWhatsApp(numero, mensaje)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={etiqueta}
      title={etiqueta}
      className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-15 place-items-center rounded-full bg-oliva-hondo text-hilo ring-3 ring-hilo hover:bg-musgo"
    >
      <LogoRed red="whatsapp" className="size-8" />
    </a>
  );
}

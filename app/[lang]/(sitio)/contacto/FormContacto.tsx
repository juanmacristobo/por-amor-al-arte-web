"use client";

import { useState } from "react";
import { enlaceWhatsApp } from "@/lib/config";
import { completar } from "@/lib/formato";
import type { Diccionario } from "../../diccionarios";
import { LogoRed } from "../../componentes/iconos";
import { campo } from "../../componentes/PaginaInterna";
import { botonPrincipal } from "../../componentes/PantallaAviso";

type Props = { whatsapp: string; textos: Diccionario["contacto"]; saludoSinNombre: string };

// Arma el mensaje y lo abre en WhatsApp. El sitio no recibe ni guarda nada de lo que se escribe.
// El botón es un link y no un envío de formulario: así abre la app igual que los otros links de
// WhatsApp, incluso desde el navegador de Instagram, que suele bloquear las ventanas nuevas.
export function FormContacto({ whatsapp, textos: t, saludoSinNombre }: Props) {
  const [nombre, setNombre] = useState("");
  const [mensaje, setMensaje] = useState("");

  const saludo = nombre.trim() ? completar(t.saludo, { nombre: nombre.trim() }) : saludoSinNombre;
  const texto = [saludo, mensaje.trim()].filter(Boolean).join("\n\n");

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="nombre" className="block text-xl font-medium">
          {t.nombre}
        </label>
        <input
          id="nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          maxLength={80}
          autoComplete="name"
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="mensaje" className="block text-xl font-medium">
          {t.mensaje}
        </label>
        <textarea
          id="mensaje"
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          rows={6}
          maxLength={1000}
          className={`${campo} block py-2.5`}
        />
      </div>
      <div>
        <a
          href={enlaceWhatsApp(whatsapp, texto)}
          target="_blank"
          rel="noopener noreferrer"
          aria-describedby="ayuda-enviar"
          className={`gap-2.5 ${botonPrincipal}`}
        >
          <LogoRed red="whatsapp" className="size-5" />
          {t.enviar}
        </a>
        <p id="ayuda-enviar" className="mt-3 text-musgo-suave">
          {t.ayuda}
        </p>
      </div>
    </div>
  );
}

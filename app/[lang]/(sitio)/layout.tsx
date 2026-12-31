import Script from "next/script";
import { auth } from "@clerk/nextjs/server";
import { leerAjustes } from "@/lib/ajustes";
import { getDiccionario, idiomaActual } from "../diccionarios";
import { Encabezado } from "../componentes/Encabezado";
import { Pie } from "../componentes/Pie";
import { BotonWhatsApp } from "../componentes/BotonWhatsApp";
import { ProveedorEntrar } from "../componentes/Sesion";

// Marco del sitio público: encabezado, pie y WhatsApp flotante.
export default async function LayoutSitio({ children }: { children: React.ReactNode }) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const [{ whatsapp }, { userId }] = await Promise.all([leerAjustes(), auth()]);

  return (
    // En las páginas cortas el contenido se estira y el pie queda al fondo de la pantalla.
    <ProveedorEntrar conSesion={Boolean(userId)}>
      <div className="flex min-h-dvh flex-col">
        <Encabezado idioma={idioma} dic={dic} conSesion={Boolean(userId)} />
        <div id="contenido" className="flex-1">
          {children}
        </div>
        <Pie idioma={idioma} dic={dic} />
        <BotonWhatsApp numero={whatsapp} etiqueta={dic.whatsapp.etiqueta} mensaje={dic.whatsapp.mensaje} />
      </div>
      {/* Cloudflare Web Analytics: cuenta visitas, sin cookies. Solo mide la dirección cargada en Cloudflare
          (hoy poramoralarte.pages.dev). El token no es secreto: viaja en la página. */}
      <Script
        type="module"
        src="https://static.cloudflareinsights.com/beacon.min.js"
        data-cf-beacon='{"token":"8f9523318c8349208a55265911b5b5e4"}'
      />
    </ProveedorEntrar>
  );
}

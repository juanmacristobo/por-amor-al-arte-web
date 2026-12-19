import { leerAjustes } from "@/lib/ajustes";
import { getDiccionario, idiomaActual } from "../diccionarios";
import { Encabezado } from "../componentes/Encabezado";
import { Pie } from "../componentes/Pie";
import { BotonWhatsApp } from "../componentes/BotonWhatsApp";

// Marco del sitio público: encabezado, pie y WhatsApp flotante.
export default async function LayoutSitio({ children }: { children: React.ReactNode }) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const { whatsapp } = await leerAjustes();

  return (
    <>
      <Encabezado idioma={idioma} dic={dic} />
      <div id="contenido">{children}</div>
      <Pie idioma={idioma} dic={dic} />
      <BotonWhatsApp numero={whatsapp} etiqueta={dic.whatsapp.etiqueta} mensaje={dic.whatsapp.mensaje} />
    </>
  );
}

import { leerAjustes } from "@/lib/ajustes";
import { enlaceWhatsApp } from "@/lib/config";
import { getDiccionario } from "../../diccionarios";
import { PantallaAviso, botonPrincipal } from "../../componentes/PantallaAviso";

export default async function LinkNoEncontrado() {
  const dic = await getDiccionario();
  const { whatsapp } = await leerAjustes();
  return (
    <PantallaAviso titulo={dic.errores.link.titulo} texto={dic.errores.link.texto}>
      <a href={enlaceWhatsApp(whatsapp, dic.whatsapp.mensaje)} target="_blank" rel="noopener noreferrer" className={botonPrincipal}>
        {dic.comoComprar.escribir}
      </a>
    </PantallaAviso>
  );
}

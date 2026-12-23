import type { Metadata } from "next";
import { leerAjustes } from "@/lib/ajustes";
import { getDiccionario } from "../../diccionarios";
import { CabeceraPagina } from "../../componentes/PaginaInterna";
import { FormContacto } from "./FormContacto";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getDiccionario()).contacto.titulo} | Por Amor al Arte` };
}

export default async function PaginaContacto() {
  const [dic, { whatsapp }] = await Promise.all([getDiccionario(), leerAjustes()]);
  const t = dic.contacto;

  return (
    <main className="space-y-1.5 bg-white pb-1.5">
      <CabeceraPagina titulo={t.titulo} fondo="rubor">
        <p className="mt-3 text-xl text-pretty">{t.bajada}</p>
      </CabeceraPagina>
      <div className="bg-hilo px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-xl">
          <FormContacto whatsapp={whatsapp} textos={t} saludoSinNombre={dic.whatsapp.mensaje} />
        </div>
      </div>
    </main>
  );
}

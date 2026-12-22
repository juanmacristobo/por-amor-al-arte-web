import { asegurarAdmin } from "@/lib/admin";
import { leerAjustes } from "@/lib/ajustes";
import { formatearFecha } from "@/lib/compras";
import { getDB } from "@/lib/db";
import { estadoInstagram } from "@/lib/instagram";
import { FormAjustes } from "./FormAjustes";
import { FormInstagram } from "./FormInstagram";

export default async function PaginaAjustes() {
  await asegurarAdmin();
  const ajustes = await leerAjustes();
  const instagram = await estadoInstagram(await getDB());

  return (
    <section>
      <h1 className="text-3xl font-semibold">Ajustes</h1>
      <p className="mt-3 max-w-prose">
        Datos generales del sitio y los datos para recibir transferencias.
      </p>
      <FormAjustes whatsapp={ajustes.whatsapp} alias={ajustes.alias} titular={ajustes.titular} cbu={ajustes.cbu} />

      <div id="instagram" className="mt-10 scroll-mt-24 border-t-2 border-crema pt-6">
        <h2 className="text-2xl font-semibold">Instagram</h2>
        <p className="mt-3 max-w-prose text-chocolate-suave">
          El inicio del sitio muestra tus últimos 4 posteos. Se actualizan solos cada 6 horas.
        </p>
        {instagram.conectado && (
          <p className="mt-4 max-w-prose rounded-lg bg-rubor px-5 py-4">
            <span className="font-medium">Conectada: @{instagram.usuario}.</span>
            {instagram.actualizado && ` Última actualización: ${formatearFecha(instagram.actualizado)}.`} El permiso vence el{" "}
            {formatearFecha(instagram.vence)} y se renueva solo.
          </p>
        )}
        {instagram.error && (
          <p className="mt-4 max-w-prose rounded-lg border-2 border-rosa bg-white px-5 py-4 font-medium">
            La última actualización falló. {instagram.error}
          </p>
        )}
        <FormInstagram conectado={instagram.conectado} emailAvisos={instagram.emailAvisos} />
      </div>
    </section>
  );
}

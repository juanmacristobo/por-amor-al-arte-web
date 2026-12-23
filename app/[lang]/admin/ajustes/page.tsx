import { asegurarAdmin } from "@/lib/admin";
import { leerAjustes } from "@/lib/ajustes";
import { formatearFecha } from "@/lib/compras";
import { getDB } from "@/lib/db";
import { estadoInstagram } from "@/lib/instagram";
import { Desplegable } from "../Desplegable";
import { ayuda } from "../estilos";
import { FormAjustes } from "./FormAjustes";
import { FormInstagram } from "./FormInstagram";

export default async function PaginaAjustes() {
  await asegurarAdmin();
  const ajustes = await leerAjustes();
  const instagram = await estadoInstagram(await getDB());

  return (
    <section className="max-w-3xl">
      <h1 className="text-3xl font-semibold">Ajustes</h1>
      <FormAjustes ajustes={ajustes} />

      <div className="mt-8">
        <Desplegable
          id="instagram"
          titulo="Instagram"
          resumen={instagram.error ? "No se actualiza" : instagram.conectado ? `@${instagram.usuario}` : "Sin conectar"}
          falta={Boolean(instagram.error) || !instagram.conectado}
          abierto={Boolean(instagram.error)}
        >
          <p className={ayuda}>El inicio del sitio muestra tus últimos 4 posteos. Se actualizan solos cada 6 horas.</p>
          {instagram.conectado && (
            <p className="mt-3">
              <span className="font-medium">Conectada: @{instagram.usuario}.</span>
              {instagram.actualizado && ` Última actualización: ${formatearFecha(instagram.actualizado)}.`}
            </p>
          )}
          {instagram.error && (
            <p className="mt-3 rounded-lg border-2 border-red-500 bg-red-50 px-4 py-3 font-medium">
              La última actualización falló. {instagram.error}
            </p>
          )}
          <FormInstagram conectado={instagram.conectado} emailAvisos={instagram.emailAvisos} />
        </Desplegable>
      </div>
    </section>
  );
}

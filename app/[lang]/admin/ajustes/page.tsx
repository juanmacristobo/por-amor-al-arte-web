import { asegurarAdmin } from "@/lib/admin";
import { leerAjustes } from "@/lib/ajustes";
import { FormAjustes } from "./FormAjustes";

export default async function PaginaAjustes() {
  await asegurarAdmin();
  const ajustes = await leerAjustes();

  return (
    <section>
      <h1 className="text-3xl font-semibold">Ajustes</h1>
      <p className="mt-3 max-w-prose">
        Datos generales del sitio y los datos para recibir transferencias.
      </p>
      <FormAjustes whatsapp={ajustes.whatsapp} alias={ajustes.alias} titular={ajustes.titular} cbu={ajustes.cbu} />
    </section>
  );
}

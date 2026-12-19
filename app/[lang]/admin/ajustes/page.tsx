import { asegurarAdmin } from "@/lib/admin";
import { leerAjustes } from "@/lib/ajustes";
import { FormAjustes } from "./FormAjustes";

export default async function PaginaAjustes() {
  await asegurarAdmin();
  const { whatsapp } = await leerAjustes();

  return (
    <section>
      <h1 className="text-3xl font-semibold">Ajustes</h1>
      <p className="mt-3 max-w-prose">
        Datos generales del sitio. Más adelante acá también van los datos para recibir transferencias.
      </p>
      <FormAjustes whatsapp={whatsapp} />
    </section>
  );
}

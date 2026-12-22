import { asegurarAdmin } from "@/lib/admin";
import { listarPatronesPanel, urlPortada } from "@/lib/patrones";
import { idiomaActual } from "../../diccionarios";
import { ListaProductos } from "../ListaProductos";
import { MedidorEspacio } from "../MedidorEspacio";
import { FormNuevoPatron } from "./Formularios";

const pesos = (c: number | null) =>
  c === null ? "" : new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(c / 100);

export default async function PaginaPatrones() {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const lista = await listarPatronesPanel();

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Patrones</h1>
        <p className="mt-3 max-w-prose">
          Creá un patrón con su nombre y después completá la foto, el PDF, la descripción y el precio. Mientras sea
          borrador, nadie lo ve.
        </p>
      </div>

      <div className="rounded-lg bg-rubor px-4 py-6 sm:px-6">
        <h2 className="mb-4 text-2xl font-semibold">Nuevo patrón</h2>
        <FormNuevoPatron idioma={idioma} />
      </div>

      {lista.length === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-chocolate/30 px-5 py-4">Todavía no hay patrones cargados.</p>
      ) : (
        <ListaProductos
          items={lista.map((p) => ({
            id: p.id,
            titulo: p.titulo,
            estado: p.estado,
            gratis: p.gratis,
            precio: pesos(p.precioArsCentavos),
            portada: urlPortada(p.portada),
            href: `/${idioma}/admin/patrones/${p.id}`,
          }))}
        />
      )}

      <MedidorEspacio />
    </section>
  );
}

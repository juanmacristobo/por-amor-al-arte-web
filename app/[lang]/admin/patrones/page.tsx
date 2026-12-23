import { asegurarAdmin } from "@/lib/admin";
import { listarPatronesPanel, urlPortada } from "@/lib/patrones";
import { idiomaActual } from "../../diccionarios";
import { Desplegable } from "../Desplegable";
import { ListaProductos } from "../ListaProductos";
import { MedidorEspacio } from "../MedidorEspacio";
import { vacio } from "../estilos";
import { FormNuevoPatron } from "./Formularios";

const pesos = (c: number | null) =>
  c === null ? "" : new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(c / 100);

export default async function PaginaPatrones() {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const lista = await listarPatronesPanel();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Patrones</h1>
        <p className="mt-1 mb-5 text-musgo-suave">Mientras un patrón sea borrador, nadie lo ve.</p>
        <Desplegable variante="accion" titulo="Nuevo patrón" abierto={lista.length === 0}>
          <p className="mb-4">Empezá por el nombre. Después cargás la foto, el PDF, la descripción y el precio.</p>
          <FormNuevoPatron idioma={idioma} />
        </Desplegable>
      </div>

      {lista.length === 0 ? (
        <p className={vacio}>Todavía no hay patrones cargados.</p>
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

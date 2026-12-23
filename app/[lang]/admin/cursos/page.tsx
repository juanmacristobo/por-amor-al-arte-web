import { asegurarAdmin } from "@/lib/admin";
import { listarCursosPanel } from "@/lib/cursos";
import { urlPortada } from "@/lib/patrones";
import { idiomaActual } from "../../diccionarios";
import { Desplegable } from "../Desplegable";
import { ListaProductos } from "../ListaProductos";
import { MedidorEspacio } from "../MedidorEspacio";
import { vacio } from "../estilos";
import { FormNuevoPatron } from "../patrones/Formularios";

const pesos = (c: number | null) =>
  c === null ? "" : new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(c / 100);

export default async function PaginaCursos() {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const lista = await listarCursosPanel();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Cursos</h1>
        <p className="mt-1 mb-5 text-musgo-suave">Mientras un curso sea borrador, nadie lo ve.</p>
        <Desplegable variante="accion" titulo="Nuevo curso" abierto={lista.length === 0}>
          <p className="mb-4">Empezá por el nombre. Después armás los módulos y las clases, cada una con su video de YouTube subido como «No listado».</p>
          <FormNuevoPatron idioma={idioma} curso />
        </Desplegable>
      </div>

      {lista.length === 0 ? (
        <p className={vacio}>Todavía no hay cursos cargados.</p>
      ) : (
        <ListaProductos
          items={lista.map((c) => ({
            id: c.id,
            titulo: c.titulo,
            estado: c.estado,
            gratis: c.gratis,
            precio: pesos(c.precioArsCentavos),
            portada: urlPortada(c.portada),
            href: `/${idioma}/admin/cursos/${c.id}`,
          }))}
        />
      )}

      <MedidorEspacio />
    </section>
  );
}

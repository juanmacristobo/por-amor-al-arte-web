import { asegurarAdmin } from "@/lib/admin";
import { listarCursosPanel } from "@/lib/cursos";
import { urlPortada } from "@/lib/patrones";
import { idiomaActual } from "../../diccionarios";
import { CabeceraPanel } from "../CabeceraPanel";
import { Desplegable } from "../Desplegable";
import { ListaProductos } from "../ListaProductos";
import { MedidorEspacio } from "../MedidorEspacio";
import { contenido, vacio } from "../estilos";
import { FormNuevoPatron } from "../patrones/Formularios";

const pesos = (c: number | null) =>
  c === null ? "" : new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(c / 100);

export default async function PaginaCursos() {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const lista = await listarCursosPanel();

  return (
    <>
      <CabeceraPanel titulo="Cursos" seccion="cursos">
        <p className="mt-2">Mientras un curso sea borrador, nadie lo ve.</p>
      </CabeceraPanel>

      <div className={`${contenido} space-y-6`}>
        <Desplegable variante="accion" titulo="Nuevo curso" abierto={lista.length === 0}>
          <p className="mb-4">Empezá por el nombre. Después armás los módulos y las clases, cada una con su video de YouTube subido como «No listado».</p>
          <FormNuevoPatron idioma={idioma} curso />
        </Desplegable>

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
      </div>
    </>
  );
}

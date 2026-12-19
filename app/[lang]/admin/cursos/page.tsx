import Link from "next/link";
import { asegurarAdmin } from "@/lib/admin";
import { listarCursosPanel } from "@/lib/cursos";
import { urlPortada } from "@/lib/patrones";
import { idiomaActual } from "../../diccionarios";
import { MedidorEspacio } from "../MedidorEspacio";
import { FormNuevoPatron } from "../patrones/Formularios";

const pesos = (c: number | null) =>
  c === null ? "" : new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(c / 100);

export default async function PaginaCursos() {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const lista = await listarCursosPanel();

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Cursos</h1>
        <p className="mt-3 max-w-prose">
          Creá un curso con su nombre y después armá los módulos y las clases. Cada clase lleva un video de YouTube
          subido como «No listado». Mientras sea borrador, nadie lo ve.
        </p>
      </div>

      <div className="rounded-lg bg-rubor px-4 py-6 sm:px-6">
        <h2 className="mb-4 text-2xl font-semibold">Nuevo curso</h2>
        <FormNuevoPatron idioma={idioma} curso />
      </div>

      {lista.length === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-chocolate/30 px-5 py-4">Todavía no hay cursos cargados.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {lista.map((c) => {
            const portada = urlPortada(c.portada);
            return (
              <li key={c.id}>
                <Link
                  href={`/${idioma}/admin/cursos/${c.id}`}
                  className="flex min-h-24 items-center gap-4 rounded-lg border-2 border-crema bg-white p-3 hover:border-rosa"
                >
                  {portada ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={portada} alt="" className="aspect-[4/5] w-16 shrink-0 rounded-md object-cover" />
                  ) : (
                    <span className="aspect-[4/5] w-16 shrink-0 rounded-md bg-crema" aria-hidden="true" />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-semibold">{c.titulo ?? "Sin nombre"}</span>
                    <span className="mt-1 block text-chocolate-suave">
                      {c.estado === "publicado" ? "Publicado" : "Borrador"}
                      {", "}
                      {c.gratis ? "gratis" : pesos(c.precioArsCentavos) || "sin precio"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <MedidorEspacio />
    </section>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { count, eq } from "drizzle-orm";
import { compras } from "@/db/esquema";
import { asegurarAdmin } from "@/lib/admin";
import { leerCurso, resumenCurso } from "@/lib/cursos";
import { getDB } from "@/lib/db";
import { urlPortada } from "@/lib/patrones";
import { idiomaActual } from "../../../diccionarios";
import { BotonConfirmar } from "../../BotonConfirmar";
import { BotonPublicar, FormPatron } from "../../patrones/Formularios";
import { SubirArchivo } from "../../patrones/SubirArchivo";
import { borrarClase, borrarCurso, borrarModulo, mover } from "../acciones";
import { FormClaseNueva, FormModulo, FormRenombrarModulo } from "../Formularios";

const aTexto = (centavos: number | null) => (centavos === null ? "" : String(centavos / 100).replace(".", ","));
const botonChico = "min-h-11 rounded-full px-4 font-medium underline underline-offset-4 hover:bg-rubor";

// Botón "Subir"/"Bajar" para un módulo o una clase.
function Mover({ id, campo, valor, direccion }: { id: number; campo: "modulo" | "clase"; valor: number; direccion: "arriba" | "abajo" }) {
  return (
    <form action={mover}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name={campo} value={valor} />
      <input type="hidden" name="direccion" value={direccion} />
      <button type="submit" className={botonChico}>
        {direccion === "arriba" ? "Subir" : "Bajar"}
      </button>
    </form>
  );
}

export default async function EditarCurso({ params }: PageProps<"/[lang]/admin/cursos/[id]">) {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const curso = await leerCurso(id);
  if (!curso) notFound();

  const db = await getDB();
  const [{ n: cantidadCompras }] = await db.select({ n: count() }).from(compras).where(eq(compras.productoId, id));
  const portada = urlPortada(curso.portada);
  const titulo = curso.textos.es?.titulo ?? "Curso sin nombre";
  const publicado = curso.estado === "publicado";
  const { cantidad, minutos } = resumenCurso(curso);

  return (
    <div className="space-y-10">
      <div>
        <Link href={`/${idioma}/admin/cursos`} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
          Volver a cursos
        </Link>
        <h1 className="mt-2 text-3xl font-semibold">{titulo}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-3">
          {publicado ? (
            <span className="rounded-full bg-menta/60 px-3 py-1 font-medium">Publicado: se ve en el sitio</span>
          ) : (
            <span className="rounded-full bg-crema px-3 py-1 font-medium">Borrador: todavía no se ve en el sitio</span>
          )}
          <Link href={`/${idioma}/cursos/${curso.slug}`} className="font-medium underline underline-offset-4">
            Ver cómo queda
          </Link>
        </p>
      </div>

      {/* Clases: lo principal de un curso, va primero */}
      <section aria-labelledby="t-clases" className="space-y-5">
        <div>
          <h2 id="t-clases" className="text-2xl font-semibold">
            Módulos y clases
          </h2>
          <p className="mt-1 text-chocolate-suave">
            {cantidad === 1 ? "1 clase" : `${cantidad} clases`}
            {minutos > 0 ? `, ${minutos} minutos en total` : ""}
          </p>
        </div>

        {curso.modulos.map((m, mi) => (
          <div key={m.id} className="rounded-lg border-2 border-crema bg-white px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-semibold">{m.titulo.es || "Módulo sin nombre"}</h3>
              <div className="flex flex-wrap gap-1">
                {mi > 0 && <Mover id={id} campo="modulo" valor={m.id} direccion="arriba" />}
                {mi < curso.modulos.length - 1 && <Mover id={id} campo="modulo" valor={m.id} direccion="abajo" />}
                <form action={borrarModulo}>
                  <input type="hidden" name="modulo" value={m.id} />
                  <BotonConfirmar
                    pregunta={`¿Borrar el módulo «${m.titulo.es}»${m.clases.length ? ` y sus ${m.clases.length} clases` : ""}? No se puede deshacer.`}
                  >
                    Borrar módulo
                  </BotonConfirmar>
                </form>
              </div>
            </div>

            <details className="mt-1">
              <summary className="inline-flex min-h-11 cursor-pointer items-center font-medium underline underline-offset-4">
                Cambiar el nombre
              </summary>
              <FormRenombrarModulo modulo={m.id} titulo={m.titulo} />
            </details>

            {m.clases.length > 0 && (
              <ol className="mt-3 divide-y divide-crema border-y border-crema">
                {m.clases.map((c, ci) => (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div className="min-w-0">
                      <p className="font-medium">{c.titulo.es}</p>
                      <p className="text-chocolate-suave">
                        {c.youtubeId ? "Con video" : <span className="font-medium text-red-800">Falta el video</span>}
                        {c.minutos ? `, ${c.minutos} min` : ""}
                        {c.materialClaveR2 ? ", con material" : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <Link href={`/${idioma}/admin/cursos/${id}/clases/${c.id}`} className={`${botonChico} inline-flex items-center`}>
                        Editar
                      </Link>
                      {ci > 0 && <Mover id={id} campo="clase" valor={c.id} direccion="arriba" />}
                      {ci < m.clases.length - 1 && <Mover id={id} campo="clase" valor={c.id} direccion="abajo" />}
                      <form action={borrarClase}>
                        <input type="hidden" name="clase" value={c.id} />
                        <BotonConfirmar pregunta={`¿Borrar la clase «${c.titulo.es}»?`}>Borrar</BotonConfirmar>
                      </form>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            <details className="mt-3 rounded-lg bg-rubor px-4 py-3" open={m.clases.length === 0}>
              <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Agregar una clase a este módulo</summary>
              <div className="mt-3">
                <FormClaseNueva modulo={m.id} />
              </div>
            </details>
          </div>
        ))}

        <div className="rounded-lg border-2 border-dashed border-chocolate/30 px-4 py-5 sm:px-5">
          <h3 className="mb-3 text-xl font-semibold">Nuevo módulo</h3>
          <FormModulo id={id} />
        </div>
      </section>

      {/* Portada */}
      <section aria-labelledby="t-portada" className="space-y-4">
        <h2 id="t-portada" className="text-2xl font-semibold">
          Foto de portada
        </h2>
        <div className="flex flex-wrap items-end gap-5">
          {portada ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portada} alt="" className="aspect-[4/5] w-40 rounded-lg border-2 border-crema object-cover" />
          ) : (
            <div className="flex aspect-[4/5] w-40 items-center justify-center rounded-lg border-2 border-dashed border-chocolate/30 px-3 text-center text-chocolate-suave">
              Sin foto
            </div>
          )}
          <SubirArchivo productoId={id} tipo="portada" texto={portada ? "Cambiar foto" : "Subir foto"} />
        </div>
      </section>

      {/* Datos y textos */}
      <section aria-labelledby="t-datos" className="space-y-4">
        <h2 id="t-datos" className="text-2xl font-semibold">
          Nombre, descripción y precio
        </h2>
        <FormPatron
          curso
          valores={{
            id,
            slug: curso.slug,
            gratis: curso.gratis,
            precioArs: aTexto(curso.precioArsCentavos),
            precioUsd: aTexto(curso.precioUsdCentavos),
            dificultad: curso.dificultad ?? "",
            categoria: curso.categoria ?? "",
            materiales: "",
            aguja: "",
            medidas: "",
            textos: Object.fromEntries(
              Object.entries(curso.textos).map(([k, t]) => [k, { titulo: t!.titulo, descripcion: t!.descripcion }]),
            ),
          }}
        />
      </section>

      {/* Publicar y borrar */}
      <section aria-labelledby="t-publicar" className="space-y-4 border-t-2 border-crema pt-8">
        <h2 id="t-publicar" className="text-2xl font-semibold">
          {publicado ? "Visible en el sitio" : "Publicar"}
        </h2>
        {!publicado && (
          <p className="max-w-prose">
            Para publicarlo hace falta el nombre, la foto, al menos una clase con video y el precio (o marcarlo gratis).
          </p>
        )}
        <BotonPublicar id={id} publicado={publicado} curso />

        {cantidadCompras === 0 ? (
          <form action={borrarCurso} className="pt-4">
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="idioma" value={idioma} />
            <BotonConfirmar pregunta={`¿Borrar «${titulo}» con todos sus módulos, clases y archivos? No se puede deshacer.`}>
              Borrar el curso
            </BotonConfirmar>
          </form>
        ) : (
          <p className="pt-4 text-chocolate-suave">
            Este curso tiene {cantidadCompras === 1 ? "1 compra" : `${cantidadCompras} compras`}, así que no se puede
            borrar: quienes lo compraron perderían el acceso. Si no querés venderlo más, ocultalo.
          </p>
        )}
      </section>
    </div>
  );
}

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
import { enlaceSuelto } from "../../../componentes/PaginaInterna";
import { CabeceraPanel } from "../../CabeceraPanel";
import { Desplegable } from "../../Desplegable";
import { EstadoPublicacion } from "../../EstadoPublicacion";
import { ayuda, botonSecundario, botonTexto, contenido, renglones } from "../../estilos";
import { FormPatron } from "../../patrones/Formularios";
import { SubirArchivo } from "../../patrones/SubirArchivo";
import { borrarClase, borrarCurso, borrarModulo, mover } from "../acciones";
import { FormClaseNueva, FormModulo, FormRenombrarModulo } from "../Formularios";

const aTexto = (centavos: number | null) => (centavos === null ? "" : String(centavos / 100).replace(".", ","));

// Botón "Subir"/"Bajar" para un módulo o una clase.
function Mover({ id, campo, valor, direccion }: { id: number; campo: "modulo" | "clase"; valor: number; direccion: "arriba" | "abajo" }) {
  return (
    <form action={mover}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name={campo} value={valor} />
      <input type="hidden" name="direccion" value={direccion} />
      <button type="submit" className={botonTexto}>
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

  const faltaPrecio = !curso.gratis && (!curso.precioArsCentavos || !curso.precioUsdCentavos);

  return (
    <>
      <CabeceraPanel titulo={titulo} seccion="cursos" volver={{ href: `/${idioma}/admin/cursos`, texto: "Volver a cursos" }}>
        <Link href={`/${idioma}/cursos/${curso.slug}`} className={`mt-1 ${enlaceSuelto}`}>
          Ver cómo queda
        </Link>
      </CabeceraPanel>

      <div className={`${contenido} space-y-1.5`}>
        <EstadoPublicacion
          id={id}
          publicado={publicado}
          curso
          hacenFalta="el nombre, la foto, al menos una clase con video y el precio en pesos y en dólares (o marcarlo gratis)"
        />

        {/* Clases: lo principal de un curso, va primero */}
        <Desplegable
          abierto
          titulo="Módulos y clases"
          resumen={cantidad === 0 ? "Faltan las clases" : `${cantidad === 1 ? "1 clase" : `${cantidad} clases`}${minutos > 0 ? `, ${minutos} minutos` : ""}`}
          falta={cantidad === 0}
        >
          {curso.modulos.map((m, mi) => (
            <section key={m.id} className="mb-4 bg-hilo px-3 pt-3 pb-2 sm:px-4">
              <h3 className="text-xl font-bold break-words">{m.titulo.es || "Módulo sin nombre"}</h3>

              {m.clases.length > 0 && (
                <ol className={`mt-2 border-y-2 border-crudo ${renglones}`}>
                  {m.clases.map((c, ci) => {
                    const borrar = (
                      <form action={borrarClase}>
                        <input type="hidden" name="clase" value={c.id} />
                        <BotonConfirmar pregunta={`¿Borrar la clase «${c.titulo.es}»?`}>Borrar</BotonConfirmar>
                      </form>
                    );
                    return (
                      <li key={c.id} className="pt-2.5 pb-1">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-medium break-words">{c.titulo.es}</p>
                            <p className={ayuda}>
                              {c.youtubeId ? "Con video" : <span className="font-semibold text-red-800">Falta el video</span>}
                              {c.minutos ? `, ${c.minutos} min` : ""}
                              {c.materialClaveR2 ? ", con material" : ""}
                            </p>
                          </div>
                          <Link
                            href={`/${idioma}/admin/cursos/${id}/clases/${c.id}`}
                            aria-label={`Editar ${c.titulo.es}`}
                            className={`${botonSecundario} inline-flex min-h-11 shrink-0 items-center`}
                          >
                            Editar
                          </Link>
                        </div>
                        <Desplegable variante="sutil" titulo={m.clases.length > 1 ? "Ordenar o borrar" : "Borrar"}>
                          <div className="-ml-3 flex flex-wrap">
                            {ci > 0 && <Mover id={id} campo="clase" valor={c.id} direccion="arriba" />}
                            {ci < m.clases.length - 1 && <Mover id={id} campo="clase" valor={c.id} direccion="abajo" />}
                            {borrar}
                          </div>
                        </Desplegable>
                      </li>
                    );
                  })}
                </ol>
              )}

              <div className="mt-2 flex flex-col gap-1">
                <Desplegable variante="sutil" titulo="Agregar una clase" abierto={m.clases.length === 0}>
                  <div className="bg-rubor px-4 py-4">
                    <FormClaseNueva modulo={m.id} />
                  </div>
                </Desplegable>
                <Desplegable variante="sutil" titulo="Cambiar este módulo">
                  <div className="-ml-3 flex flex-wrap">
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
                  <FormRenombrarModulo modulo={m.id} titulo={m.titulo} />
                </Desplegable>
              </div>
            </section>
          ))}

          <Desplegable variante="accion" titulo="Nuevo módulo" abierto={curso.modulos.length === 0}>
            <FormModulo id={id} />
          </Desplegable>
        </Desplegable>

        {/* Portada */}
        <Desplegable titulo="Foto de portada" resumen={portada ? "Cargada" : "Falta"} falta={!portada}>
          <div className="flex flex-wrap items-end gap-5">
            {portada ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={portada} alt="" className="aspect-[4/5] w-36 object-cover" />
            ) : (
              <div className="flex aspect-[4/5] w-36 items-center justify-center bg-arena px-3 text-center">
                Sin foto
              </div>
            )}
            <SubirArchivo productoId={id} tipo="portada" texto={portada ? "Cambiar foto" : "Subir foto"} />
          </div>
        </Desplegable>

        {/* Datos y textos */}
        <Desplegable titulo="Nombre, descripción y precio" resumen={faltaPrecio ? "Falta el precio" : undefined} falta={faltaPrecio}>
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
        </Desplegable>

        <div className="pt-6">
          {cantidadCompras === 0 ? (
            <form action={borrarCurso} className="-ml-3">
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="idioma" value={idioma} />
              <BotonConfirmar pregunta={`¿Borrar «${titulo}» con todos sus módulos, clases y archivos? No se puede deshacer.`}>
                Borrar el curso
              </BotonConfirmar>
            </form>
          ) : (
            <p className={ayuda}>
              No se puede borrar porque tiene {cantidadCompras === 1 ? "1 compra" : `${cantidadCompras} compras`}: quienes lo
              compraron perderían el acceso. Si no querés venderlo más, ocultalo.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

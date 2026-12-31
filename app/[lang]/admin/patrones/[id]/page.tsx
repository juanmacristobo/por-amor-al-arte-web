import { notFound } from "next/navigation";
import { count, eq } from "drizzle-orm";
import { compras } from "@/db/esquema";
import { asegurarAdmin } from "@/lib/admin";
import { formatearBytes } from "@/lib/archivos";
import { getDB } from "@/lib/db";
import { IDIOMAS } from "@/lib/idiomas";
import { leerPatron, urlPortada, type DatosPatron } from "@/lib/patrones";
import { idiomaActual } from "../../../diccionarios";
import { BotonConfirmar } from "../../BotonConfirmar";
import { CabeceraPanel } from "../../CabeceraPanel";
import { Desplegable } from "../../Desplegable";
import { EstadoPublicacion } from "../../EstadoPublicacion";
import { MedidorEspacio } from "../../MedidorEspacio";
import { ayuda, botonTexto, contenido, renglones } from "../../estilos";
import { borrarBloque, borrarPatron, borrarPdf, moverBloque } from "../acciones";
import { FormBloque, FormPatron } from "../Formularios";
import { SubirArchivo } from "../SubirArchivo";

const NOMBRE_IDIOMA = { es: "Español", en: "Inglés", pt: "Portugués" } as const;
const NOMBRE_BLOQUE = { video: "Video", link: "Link", texto: "Texto" } as const;

const aTexto = (centavos: number | null) => (centavos === null ? "" : String(centavos / 100).replace(".", ","));

export default async function EditarPatron({ params }: PageProps<"/[lang]/admin/patrones/[id]">) {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const patron = await leerPatron(id);
  if (!patron) notFound();

  const db = await getDB();
  const [{ n: cantidadCompras }] = await db.select({ n: count() }).from(compras).where(eq(compras.productoId, id));
  const datos = (patron.datos ?? {}) as DatosPatron;
  const portada = urlPortada(patron.portada);
  const titulo = patron.textos.es?.titulo ?? "Patrón sin nombre";
  const publicado = patron.estado === "publicado";

  // Se abre solo lo primero que falta; lo ya cargado queda plegado, con su resumen.
  const cantidadPdfs = Object.keys(patron.pdfs).length;
  const faltaPrecio = !patron.gratis && (!patron.precioArsCentavos || !patron.precioUsdCentavos);
  const primero = !portada ? "foto" : cantidadPdfs === 0 ? "pdf" : faltaPrecio ? "datos" : "";

  return (
    <>
      <CabeceraPanel titulo={titulo} seccion="patrones" volver={{ href: `/${idioma}/admin/patrones`, texto: "Volver a patrones" }} />

      <div className={`${contenido} space-y-1.5`}>
        <EstadoPublicacion id={id} publicado={publicado} hacenFalta="el nombre, la foto, al menos un PDF y el precio en pesos y en dólares (o marcarlo gratis)" />

        <Desplegable titulo="Foto de portada" resumen={portada ? "Cargada" : "Falta"} falta={!portada} abierto={primero === "foto"}>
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

        <Desplegable
          titulo="PDF del patrón"
          resumen={cantidadPdfs === 0 ? "Falta" : IDIOMAS.filter((i) => patron.pdfs[i]).map((i) => NOMBRE_IDIOMA[i]).join(", ")}
          falta={cantidadPdfs === 0}
          abierto={primero === "pdf"}
        >
          <p className={ayuda}>Uno por idioma. Si falta el de un idioma, se ofrece el que haya.</p>
          <ul className={`mt-2 ${renglones}`}>
            {IDIOMAS.map((i) => {
              const pdf = patron.pdfs[i];
              return (
                <li key={i} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{NOMBRE_IDIOMA[i]}</p>
                    <p className="break-words text-musgo-suave">
                      {pdf ? `${pdf.nombreArchivo} (${formatearBytes(pdf.bytes)})` : "Sin PDF"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <SubirArchivo productoId={id} tipo="pdf" idioma={i} texto={pdf ? "Reemplazar" : "Subir PDF"} />
                    {pdf && (
                      <form action={borrarPdf}>
                        <input type="hidden" name="id" value={id} />
                        <input type="hidden" name="idioma_pdf" value={i} />
                        <BotonConfirmar pregunta={`¿Borrar el PDF en ${NOMBRE_IDIOMA[i].toLowerCase()}?`}>Borrar</BotonConfirmar>
                      </form>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="pt-3">
            <MedidorEspacio />
          </div>
        </Desplegable>

        <Desplegable
          titulo="Nombre, descripción y precio"
          resumen={faltaPrecio ? "Falta el precio" : undefined}
          falta={faltaPrecio}
          abierto={primero === "datos"}
        >
          <FormPatron
            valores={{
              id,
              slug: patron.slug,
              gratis: patron.gratis,
              precioArs: aTexto(patron.precioArsCentavos),
              precioUsd: aTexto(patron.precioUsdCentavos),
              dificultad: patron.dificultad ?? "",
              categoria: patron.categoria ?? "",
              materiales: datos.materiales ?? "",
              aguja: datos.aguja ?? "",
              medidas: datos.medidas ?? "",
              textos: Object.fromEntries(
                Object.entries(patron.textos).map(([k, t]) => [k, { titulo: t!.titulo, descripcion: t!.descripcion }]),
              ),
            }}
          />
        </Desplegable>

        <Desplegable
          titulo="Material extra"
          resumen={patron.bloques.length === 0 ? "Opcional" : patron.bloques.length === 1 ? "1 cargado" : `${patron.bloques.length} cargados`}
        >
          <p className={ayuda}>
            Videos, links o textos que aparecen debajo del PDF. Si ya están adentro del PDF, dejá esto vacío.
          </p>
          {patron.bloques.length > 0 && (
            <ul className={`mt-2 ${renglones}`}>
              {patron.bloques.map((b, i) => (
                <li key={b.id} className="py-3">
                  <p className="font-semibold">
                    {NOMBRE_BLOQUE[b.tipo]}
                    {b.titulo.es ? `: ${b.titulo.es}` : ""}
                  </p>
                  {b.tipo === "video" && <p className="text-musgo-suave">youtu.be/{b.valor}</p>}
                  {b.tipo === "link" && <p className="break-all text-musgo-suave">{b.valor}</p>}
                  {b.tipo === "texto" && <p className="line-clamp-2 text-musgo-suave">{b.contenido.es}</p>}
                  <div className="-ml-3 flex flex-wrap">
                    {i > 0 && (
                      <form action={moverBloque}>
                        <input type="hidden" name="id" value={id} />
                        <input type="hidden" name="bloque" value={b.id} />
                        <input type="hidden" name="direccion" value="arriba" />
                        <button type="submit" className={botonTexto}>
                          Subir
                        </button>
                      </form>
                    )}
                    {i < patron.bloques.length - 1 && (
                      <form action={moverBloque}>
                        <input type="hidden" name="id" value={id} />
                        <input type="hidden" name="bloque" value={b.id} />
                        <input type="hidden" name="direccion" value="abajo" />
                        <button type="submit" className={botonTexto}>
                          Bajar
                        </button>
                      </form>
                    )}
                    <form action={borrarBloque}>
                      <input type="hidden" name="bloque" value={b.id} />
                      <BotonConfirmar pregunta="¿Borrar este material?">Borrar</BotonConfirmar>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3">
            <Desplegable variante="accion" titulo="Agregar material">
              <FormBloque id={id} />
            </Desplegable>
          </div>
        </Desplegable>

        <div className="pt-6">
          {cantidadCompras === 0 ? (
            <form action={borrarPatron} className="-ml-3">
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="idioma" value={idioma} />
              <BotonConfirmar pregunta={`¿Borrar «${titulo}» con sus PDFs y fotos? No se puede deshacer.`}>
                Borrar el patrón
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

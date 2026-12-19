import Link from "next/link";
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
import { MedidorEspacio } from "../../MedidorEspacio";
import { borrarBloque, borrarPatron, borrarPdf, moverBloque } from "../acciones";
import { BotonPublicar, FormBloque, FormPatron } from "../Formularios";
import { SubirArchivo } from "../SubirArchivo";

const NOMBRE_IDIOMA = { es: "Español", en: "Inglés", it: "Italiano" } as const;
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

  return (
    <div className="space-y-10">
      <div>
        <Link href={`/${idioma}/admin/patrones`} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
          Volver a patrones
        </Link>
        <h1 className="mt-2 text-3xl font-semibold">{titulo}</h1>
        <p className="mt-2">
          {publicado ? (
            <span className="rounded-full bg-menta/60 px-3 py-1 font-medium">Publicado: se ve en el sitio</span>
          ) : (
            <span className="rounded-full bg-crema px-3 py-1 font-medium">Borrador: todavía no se ve en el sitio</span>
          )}
        </p>
      </div>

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

      {/* PDFs */}
      <section aria-labelledby="t-pdfs" className="space-y-4">
        <h2 id="t-pdfs" className="text-2xl font-semibold">
          PDF del patrón
        </h2>
        <p className="max-w-prose">
          Subí uno por idioma. Si falta el de un idioma, a quien visite en ese idioma se le ofrece el que haya.
        </p>
        <ul className="space-y-3">
          {IDIOMAS.map((i) => {
            const pdf = patron.pdfs[i];
            return (
              <li key={i} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-crema bg-white px-4 py-3">
                <div>
                  <p className="font-semibold">{NOMBRE_IDIOMA[i]}</p>
                  <p className="text-chocolate-suave">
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
        <MedidorEspacio />
      </section>

      {/* Datos y textos */}
      <section aria-labelledby="t-datos" className="space-y-4">
        <h2 id="t-datos" className="text-2xl font-semibold">
          Nombre, descripción y datos
        </h2>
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
      </section>

      {/* Material extra */}
      <section aria-labelledby="t-extra" className="space-y-4">
        <h2 id="t-extra" className="text-2xl font-semibold">
          Material extra en la página
        </h2>
        <p className="max-w-prose">
          Videos, links o textos que aparecen debajo del PDF. Si preferís, podés poner ese material directamente
          dentro del PDF y dejar esto vacío.
        </p>
        {patron.bloques.length > 0 && (
          <ul className="space-y-3">
            {patron.bloques.map((b, i) => (
              <li key={b.id} className="rounded-lg border-2 border-crema bg-white px-4 py-3">
                <p className="font-semibold">
                  {NOMBRE_BLOQUE[b.tipo]}
                  {b.titulo.es ? `: ${b.titulo.es}` : ""}
                </p>
                {b.tipo === "video" && <p className="text-chocolate-suave">youtu.be/{b.valor}</p>}
                {b.tipo === "link" && <p className="break-all text-chocolate-suave">{b.valor}</p>}
                {b.tipo === "texto" && <p className="line-clamp-2 text-chocolate-suave">{b.contenido.es}</p>}
                <div className="mt-2 flex flex-wrap gap-1">
                  {i > 0 && (
                    <form action={moverBloque}>
                      <input type="hidden" name="id" value={id} />
                      <input type="hidden" name="bloque" value={b.id} />
                      <input type="hidden" name="direccion" value="arriba" />
                      <button type="submit" className="min-h-11 rounded-full px-4 font-medium underline underline-offset-4 hover:bg-rubor">
                        Subir
                      </button>
                    </form>
                  )}
                  {i < patron.bloques.length - 1 && (
                    <form action={moverBloque}>
                      <input type="hidden" name="id" value={id} />
                      <input type="hidden" name="bloque" value={b.id} />
                      <input type="hidden" name="direccion" value="abajo" />
                      <button type="submit" className="min-h-11 rounded-full px-4 font-medium underline underline-offset-4 hover:bg-rubor">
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
        <div className="rounded-lg bg-rubor px-4 py-6 sm:px-6">
          <h3 className="mb-5 text-xl font-semibold">Agregar material</h3>
          <FormBloque id={id} />
        </div>
      </section>

      {/* Publicar y borrar */}
      <section aria-labelledby="t-publicar" className="space-y-4 border-t-2 border-crema pt-8">
        <h2 id="t-publicar" className="text-2xl font-semibold">
          {publicado ? "Visible en el sitio" : "Publicar"}
        </h2>
        {!publicado && (
          <p className="max-w-prose">Para publicarlo hace falta el nombre, la foto, al menos un PDF y el precio (o marcarlo gratis).</p>
        )}
        <BotonPublicar id={id} publicado={publicado} />

        {cantidadCompras === 0 ? (
          <form action={borrarPatron} className="pt-4">
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="idioma" value={idioma} />
            <BotonConfirmar pregunta={`¿Borrar «${titulo}» con sus PDFs y fotos? No se puede deshacer.`}>
              Borrar el patrón
            </BotonConfirmar>
          </form>
        ) : (
          <p className="pt-4 text-chocolate-suave">
            Este patrón tiene {cantidadCompras === 1 ? "1 compra" : `${cantidadCompras} compras`}, así que no se puede
            borrar: quienes lo compraron perderían el acceso. Si no querés venderlo más, ocultalo.
          </p>
        )}
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SignInButton } from "@clerk/nextjs";
import { accesoA } from "@/lib/acceso";
import { usuarioActual } from "@/lib/admin";
import { compraPendiente } from "@/lib/compras";
import { completar, formatearPrecio } from "@/lib/formato";
import type { Idioma } from "@/lib/idiomas";
import { crearSlug, leerPatronPorSlug, pdfParaIdioma, urlPortada, type BloqueExtra, type DatosPatron, type PatronCompleto } from "@/lib/patrones";
import { getDiccionario, idiomaActual } from "../../../diccionarios";
import { VisorPdf } from "../../../componentes/VisorPdf";
import { BotonDescargar } from "../../../componentes/BotonDescargar";
import { Banderin } from "../../../componentes/TarjetaPatron";

type Props = PageProps<"/[lang]/patrones/[slug]">;

const textoEn = (patron: PatronCompleto, idioma: Idioma) => patron.textos[idioma] ?? patron.textos.es;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const patron = await leerPatronPorSlug((await params).slug);
  if (!patron || patron.estado !== "publicado") return { title: dic.sitio.titulo };
  const texto = textoEn(patron, idioma);
  return { title: `${texto?.titulo} | ${dic.sitio.titulo}`, description: texto?.descripcion.slice(0, 160) };
}

export default async function PaginaPatron({ params }: Props) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const t = dic.patrones;
  const patron = await leerPatronPorSlug((await params).slug);
  if (!patron) notFound();

  const acceso = await accesoA(patron);
  const esAdmin = acceso.puede && acceso.motivo === "admin";
  // Los borradores solo los ve la admin, para revisar antes de publicar.
  if (patron.estado !== "publicado" && !esAdmin) notFound();

  const texto = textoEn(patron, idioma);
  const datos = (patron.datos ?? {}) as DatosPatron;
  const portada = urlPortada(patron.portada);
  const pdf = pdfParaIdioma(patron, idioma);
  const marca = completar(t.marca, { email: acceso.puede ? acceso.email : "" });
  const urlPdf = pdf ? `/api/patrones/${patron.slug}/pdf?idioma=${pdf.idioma}` : null;
  const usuario = await usuarioActual();
  const pendiente = !acceso.puede && usuario ? await compraPendiente(usuario.id, patron.id) : null;

  const filasDatos = [
    { etiqueta: t.datos.dificultad, valor: patron.dificultad ? t.dificultad[patron.dificultad] : null },
    { etiqueta: t.datos.aguja, valor: datos.aguja },
    { etiqueta: t.datos.medidas, valor: datos.medidas },
    { etiqueta: t.datos.categoria, valor: patron.categoria },
    { etiqueta: t.datos.materiales, valor: datos.materiales },
  ].filter((f) => f.valor);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href={`/${idioma}/patrones`}
        className="inline-flex min-h-11 items-center underline decoration-rosa decoration-2 underline-offset-4"
      >
        {t.volver}
      </Link>

      {patron.estado !== "publicado" && <p className="mt-4 rounded-lg bg-crema px-4 py-3 font-medium">{t.borrador}</p>}

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-12">
        <div className="relative">
          {portada ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portada} alt="" className="aspect-[4/5] w-full rounded-md object-cover" />
          ) : (
            <div className="aspect-[4/5] w-full rounded-md bg-crema" />
          )}
          {patron.gratis && <Banderin texto={t.gratis} />}
        </div>

        <div>
          <h1 className="text-4xl leading-tight font-medium text-balance sm:text-5xl">{texto?.titulo}</h1>

          {!patron.gratis && patron.precioArsCentavos !== null && patron.precioUsdCentavos !== null && (
            <p className="mt-3 text-2xl">
              {formatearPrecio(patron.precioArsCentavos / 100, "ARS", idioma)}
              <span className="text-chocolate-suave"> / {formatearPrecio(patron.precioUsdCentavos / 100, "USD", idioma)}</span>
            </p>
          )}

          {texto?.descripcion && (
            <div className="mt-5 max-w-[38rem] space-y-3 text-pretty">
              {texto.descripcion.split(/\n{2,}/).map((parrafo, i) => (
                <p key={i} className="whitespace-pre-line">
                  {parrafo}
                </p>
              ))}
            </div>
          )}

          {filasDatos.length > 0 && (
            <dl className="mt-6 max-w-[38rem] divide-y divide-dashed divide-chocolate/30 border-y border-dashed border-chocolate/30">
              {filasDatos.map((f) => (
                <div key={f.etiqueta} className="grid grid-cols-[8rem_1fr] gap-4 py-2.5">
                  <dt className="text-chocolate-suave">{f.etiqueta}</dt>
                  <dd className="whitespace-pre-line">{f.valor}</dd>
                </div>
              ))}
            </dl>
          )}

          {/* Qué puede hacer quien visita */}
          <div className="mt-8">
            {acceso.puede ? (
              urlPdf ? (
                <BotonDescargar
                  url={`${urlPdf}&descargar=1`}
                  nombreArchivo={`${crearSlug(texto?.titulo ?? patron.slug)}.pdf`}
                  marca={marca}
                  textos={{ descargar: t.descargar, preparando: t.preparando, error: t.errorDescarga }}
                />
              ) : (
                <p className="rounded-lg bg-rubor px-4 py-3">{t.sinPdf}</p>
              )
            ) : acceso.motivo === "sin-sesion" && patron.gratis ? (
              <div className="max-w-[34rem] rounded-lg bg-rubor px-5 py-5">
                <p>{t.entrarParaVer}</p>
                <SignInButton mode="modal">
                  <button className="mt-4 min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave">
                    {t.entrar}
                  </button>
                </SignInButton>
              </div>
            ) : pendiente ? (
              <div className="max-w-[34rem] rounded-lg bg-crema px-5 py-5">
                <p>{dic.compra.esperando}</p>
                <Link
                  href={`/${idioma}/compras/${pendiente.id}`}
                  className="mt-4 inline-flex min-h-12 items-center rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave"
                >
                  {dic.compra.verCompra}
                </Link>
              </div>
            ) : (
              <Link
                href={`/${idioma}/comprar/${patron.slug}`}
                className="inline-flex min-h-12 items-center rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave"
              >
                {dic.compra.comprarPatron}
              </Link>
            )}
          </div>
        </div>
      </div>

      {acceso.puede && urlPdf && (
        <section aria-label={texto?.titulo} className="mx-auto mt-12 max-w-3xl">
          <div className="puntada mb-8" aria-hidden="true" />
          <VisorPdf url={urlPdf} marca={marca} textos={t.visor} />
        </section>
      )}

      {acceso.puede && patron.bloques.length > 0 && (
        <section aria-labelledby="t-extra" className="mx-auto mt-12 max-w-3xl">
          <h2 id="t-extra" className="text-3xl font-medium">
            {t.materialExtra}
          </h2>
          <div className="mt-6 space-y-8">
            {patron.bloques.map((b) => (
              <Bloque key={b.id} bloque={b} idioma={idioma} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function Bloque({ bloque, idioma }: { bloque: BloqueExtra; idioma: Idioma }) {
  const titulo = bloque.titulo[idioma] ?? bloque.titulo.es;
  const contenido = bloque.contenido[idioma] ?? bloque.contenido.es;

  if (bloque.tipo === "video" && bloque.valor) {
    return (
      <figure>
        {titulo && <figcaption className="mb-3 text-xl font-medium">{titulo}</figcaption>}
        {/* youtube-nocookie: no guarda cookies de seguimiento hasta que se reproduce. */}
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${bloque.valor}?rel=0`}
          title={titulo || "YouTube"}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="aspect-video w-full rounded-md bg-crema"
        />
      </figure>
    );
  }
  if (bloque.tipo === "link" && bloque.valor) {
    return (
      <p>
        <a
          href={bloque.valor}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xl underline decoration-rosa decoration-2 underline-offset-4 hover:decoration-chocolate"
        >
          {titulo || bloque.valor}
        </a>
      </p>
    );
  }
  return (
    <div>
      {titulo && <h3 className="mb-2 text-xl font-medium">{titulo}</h3>}
      <p className="whitespace-pre-line">{contenido}</p>
    </div>
  );
}

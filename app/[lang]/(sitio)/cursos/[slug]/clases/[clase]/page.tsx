import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { accesoA, registrarUso } from "@/lib/acceso";
import { clasesEnOrden, enIdioma, leerCursoPorSlug } from "@/lib/cursos";
import { completar } from "@/lib/formato";
import { crearSlug } from "@/lib/patrones";
import { getDiccionario, idiomaActual } from "../../../../../diccionarios";
import { BotonDescargar } from "../../../../../componentes/BotonDescargar";
import { Volver, enlaceSuelto } from "../../../../../componentes/PaginaInterna";
import { botonPrincipal } from "../../../../../componentes/PantallaAviso";

export const metadata: Metadata = { robots: { index: false } };

export default async function PaginaClase({ params }: PageProps<"/[lang]/cursos/[slug]/clases/[clase]">) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const t = dic.cursos;
  const p = await params;
  const curso = await leerCursoPorSlug(p.slug);
  if (!curso) notFound();

  const acceso = await accesoA(curso);
  if (curso.estado !== "publicado" && !(acceso.puede && acceso.motivo === "admin")) notFound();
  const urlCurso = `/${idioma}/cursos/${curso.slug}`;
  // Sin acceso, de vuelta a la página del curso (ahí está el botón para comprar o entrar).
  if (!acceso.puede) redirect(urlCurso);

  const todas = clasesEnOrden(curso);
  const i = todas.findIndex((c) => c.id === Number(p.clase));
  if (i < 0) notFound();
  const clase = todas[i];
  // Los links a las clases van sin prefetch: si no, Next podría cargarla por adelantado y anotarla como vista.
  await registrarUso(acceso, "visto");
  const anterior = todas[i - 1];
  const siguiente = todas[i + 1];
  const titulo = enIdioma(clase.titulo, idioma);
  const descripcion = enIdioma(clase.descripcion, idioma);
  const tituloCurso = (curso.textos[idioma] ?? curso.textos.es)?.titulo ?? "";
  const urlClase = (id: number) => `${urlCurso}/clases/${id}`;

  return (
    <main className="space-y-1.5 bg-white pb-1.5">
      <Volver href={urlCurso}>{tituloCurso}</Volver>

      <div className="grid gap-1.5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex flex-col gap-1.5">
          {clase.youtubeId ? (
            // En pantallas muy anchas el video no crece más: el verde lo completa a los costados.
            <div className="bg-musgo">
              {/* youtube-nocookie: YouTube no guarda cookies de seguimiento hasta que se reproduce. */}
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${clase.youtubeId}?rel=0&modestbranding=1`}
                title={titulo}
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                className="mx-auto aspect-video w-full max-w-5xl"
              />
            </div>
          ) : (
            <p className="flex min-h-48 items-center justify-center bg-arena px-6 text-center">{t.sinVideo}</p>
          )}

          <div className="flex-1 bg-hilo px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
            <div className="mx-auto max-w-3xl">
              <h1 className="text-3xl leading-tight font-medium text-balance sm:text-4xl">{titulo}</h1>
              <p className="mt-2 text-musgo-suave">
                {enIdioma(clase.modulo.titulo, idioma)}, {completar(t.claseDe, { n: i + 1, total: todas.length })}
              </p>
              {descripcion && <p className="mt-4 whitespace-pre-line text-pretty">{descripcion}</p>}

              {clase.materialClaveR2 && (
                <section aria-labelledby="t-material" className="mt-8 bg-rubor px-5 py-5">
                  <h2 id="t-material" className="mb-4 text-xl font-medium">
                    {t.material}
                  </h2>
                  <BotonDescargar
                    url={`/api/cursos/${curso.slug}/clases/${clase.id}/material`}
                    nombreArchivo={`${crearSlug(titulo)}.pdf`}
                    marca={completar(dic.patrones.marca, { email: acceso.email })}
                    textos={{ descargar: t.descargarMaterial, preparando: dic.patrones.preparando, error: dic.patrones.errorDescarga }}
                  />
                </section>
              )}

              <nav aria-label={t.temario} className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-arena pt-5">
                {anterior ? (
                  <Link href={urlClase(anterior.id)} prefetch={false} className={enlaceSuelto}>
                    {t.anterior}
                  </Link>
                ) : (
                  <span />
                )}
                {siguiente ? (
                  <Link href={urlClase(siguiente.id)} prefetch={false} className={botonPrincipal}>
                    {t.siguiente}
                  </Link>
                ) : (
                  <Link href={urlCurso} className={enlaceSuelto}>
                    {t.volverCurso}
                  </Link>
                )}
              </nav>
            </div>
          </div>
        </div>

        {/* Temario: al costado en PC, abajo en celular */}
        <aside aria-labelledby="t-temario-lateral" className="bg-lino px-4 py-7 sm:px-6 lg:px-5">
          <h2 id="t-temario-lateral" className="text-2xl font-medium">
            {t.temario}
          </h2>
          <div className="mt-3 space-y-5">
            {curso.modulos
              .filter((m) => m.clases.length > 0)
              .map((m) => (
                <div key={m.id}>
                  <p className="font-medium text-musgo-suave">{enIdioma(m.titulo, idioma)}</p>
                  <ol className="mt-1">
                    {m.clases.map((c) => {
                      const actual = c.id === clase.id;
                      return (
                        <li key={c.id}>
                          <Link
                            href={urlClase(c.id)}
                            prefetch={false}
                            aria-current={actual ? "page" : undefined}
                            className={
                              "flex min-h-11 items-center justify-between gap-3 px-3 py-1.5 " +
                              (actual ? "bg-rosa font-medium" : "hover:bg-rubor")
                            }
                          >
                            <span>{enIdioma(c.titulo, idioma)}</span>
                            {c.minutos ? <span className="shrink-0 text-base text-musgo-suave tabular-nums">{c.minutos} min</span> : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
          </div>
        </aside>
      </div>
    </main>
  );
}

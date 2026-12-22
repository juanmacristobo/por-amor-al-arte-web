import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { accesoA, registrarUso } from "@/lib/acceso";
import { clasesEnOrden, enIdioma, leerCursoPorSlug } from "@/lib/cursos";
import { completar } from "@/lib/formato";
import { crearSlug } from "@/lib/patrones";
import { getDiccionario, idiomaActual } from "../../../../../diccionarios";
import { BotonDescargar } from "../../../../../componentes/BotonDescargar";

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
  const enlace = "inline-flex min-h-12 items-center underline decoration-rosa decoration-2 underline-offset-4 hover:decoration-chocolate";

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <Link href={urlCurso} className={enlace}>
        {tituloCurso}
      </Link>

      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div>
          {clase.youtubeId ? (
            // youtube-nocookie: YouTube no guarda cookies de seguimiento hasta que se reproduce.
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${clase.youtubeId}?rel=0&modestbranding=1`}
              title={titulo}
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className="aspect-video w-full rounded-md bg-chocolate"
            />
          ) : (
            <p className="flex aspect-video w-full items-center justify-center rounded-md bg-crema px-6 text-center">{t.sinVideo}</p>
          )}

          <p className="mt-6 text-chocolate-suave">
            {enIdioma(clase.modulo.titulo, idioma)}, {completar(t.claseDe, { n: i + 1, total: todas.length })}
          </p>
          <h1 className="mt-1 text-3xl leading-tight font-medium text-balance sm:text-4xl">{titulo}</h1>
          {descripcion && <p className="mt-4 max-w-[40rem] whitespace-pre-line text-pretty">{descripcion}</p>}

          {clase.materialClaveR2 && (
            <section aria-labelledby="t-material" className="mt-8 max-w-[40rem] rounded-lg bg-rubor px-5 py-5">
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

          <nav aria-label={t.temario} className="mt-10 flex flex-wrap justify-between gap-4 border-t border-dashed border-chocolate/30 pt-4">
            {anterior ? (
              <Link href={urlClase(anterior.id)} prefetch={false} className={enlace}>
                {t.anterior}
              </Link>
            ) : (
              <span />
            )}
            {siguiente ? (
              <Link
                href={urlClase(siguiente.id)}
                prefetch={false}
                className="inline-flex min-h-12 items-center rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave"
              >
                {t.siguiente}
              </Link>
            ) : (
              <Link href={urlCurso} className={enlace}>
                {t.volverCurso}
              </Link>
            )}
          </nav>
        </div>

        {/* Temario: al costado en PC, abajo en celular */}
        <aside aria-labelledby="t-temario-lateral">
          <h2 id="t-temario-lateral" className="text-xl font-medium">
            {t.temario}
          </h2>
          <div className="mt-3 space-y-5">
            {curso.modulos
              .filter((m) => m.clases.length > 0)
              .map((m) => (
                <div key={m.id}>
                  <p className="font-medium text-chocolate-suave">{enIdioma(m.titulo, idioma)}</p>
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
                              "flex min-h-11 items-center justify-between gap-3 rounded-md px-3 py-1.5 " +
                              (actual ? "bg-rosa-suave font-medium" : "hover:bg-rubor")
                            }
                          >
                            <span>{enIdioma(c.titulo, idioma)}</span>
                            {c.minutos ? <span className="shrink-0 text-sm text-chocolate-suave tabular-nums">{c.minutos} min</span> : null}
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

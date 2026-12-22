import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SignInButton } from "@clerk/nextjs";
import { accesoA } from "@/lib/acceso";
import { usuarioActual } from "@/lib/admin";
import { compraPendiente } from "@/lib/compras";
import { clasesEnOrden, enIdioma, leerCursoPorSlug, resumenCurso, type CursoCompleto } from "@/lib/cursos";
import { completar, formatearPrecio } from "@/lib/formato";
import type { Idioma } from "@/lib/idiomas";
import { urlPortada } from "@/lib/patrones";
import { getDiccionario, idiomaActual } from "../../../diccionarios";
import { Banderin } from "../../../componentes/TarjetaPatron";
import { textoDuracion } from "../../../componentes/TarjetaCurso";

type Props = PageProps<"/[lang]/cursos/[slug]">;

const textoEn = (curso: CursoCompleto, idioma: Idioma) => curso.textos[idioma] ?? curso.textos.es;
const boton =
  "inline-flex min-h-12 items-center rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const curso = await leerCursoPorSlug((await params).slug);
  if (!curso || curso.estado !== "publicado") return { title: dic.sitio.titulo };
  const texto = textoEn(curso, idioma);
  return { title: `${texto?.titulo} | ${dic.sitio.titulo}`, description: texto?.descripcion.slice(0, 160) };
}

export default async function PaginaCurso({ params }: Props) {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const t = dic.cursos;
  const curso = await leerCursoPorSlug((await params).slug);
  if (!curso) notFound();

  const acceso = await accesoA(curso);
  if (curso.estado !== "publicado" && !(acceso.puede && acceso.motivo === "admin")) notFound();

  const usuario = await usuarioActual();
  const pendiente = !acceso.puede && usuario ? await compraPendiente(usuario.id, curso.id) : null;
  const texto = textoEn(curso, idioma);
  const portada = urlPortada(curso.portada);
  const { cantidad, minutos } = resumenCurso(curso);
  const primera = clasesEnOrden(curso)[0];
  const urlClase = (id: number) => `/${idioma}/cursos/${curso.slug}/clases/${id}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href={`/${idioma}/cursos`}
        className="inline-flex min-h-11 items-center underline decoration-rosa decoration-2 underline-offset-4"
      >
        {t.volver}
      </Link>

      {curso.estado !== "publicado" && <p className="mt-4 rounded-lg bg-crema px-4 py-3 font-medium">{t.borrador}</p>}

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-12">
        <div className="relative">
          {portada ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portada} alt="" className="aspect-[3/4] w-full rounded-md object-cover" />
          ) : (
            <div className="aspect-[3/4] w-full rounded-md bg-crema" />
          )}
          {curso.gratis && <Banderin texto={dic.patrones.gratis} />}
        </div>

        <div>
          <h1 className="text-4xl leading-tight font-medium text-balance sm:text-5xl">{texto?.titulo}</h1>
          {cantidad > 0 && <p className="mt-3 text-xl text-chocolate-suave">{textoDuracion(dic, cantidad, minutos)}</p>}
          {curso.dificultad && <p className="mt-1 text-chocolate-suave">{dic.patrones.dificultad[curso.dificultad]}</p>}

          {!curso.gratis && curso.precioArsCentavos !== null && curso.precioUsdCentavos !== null && (
            <p className="mt-4 text-2xl">
              {formatearPrecio(curso.precioArsCentavos / 100, "ARS", idioma)}
              <span className="text-chocolate-suave"> / {formatearPrecio(curso.precioUsdCentavos / 100, "USD", idioma)}</span>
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

          <div className="mt-8">
            {acceso.puede ? (
              primera && (
                <Link href={urlClase(primera.id)} prefetch={false} className={boton}>
                  {t.empezar}
                </Link>
              )
            ) : acceso.motivo === "sin-sesion" && curso.gratis ? (
              <div className="max-w-[34rem] rounded-lg bg-rubor px-5 py-5">
                <p>{t.entrarParaVer}</p>
                <SignInButton mode="modal">
                  <button className={`mt-4 ${boton}`}>{t.entrar}</button>
                </SignInButton>
              </div>
            ) : pendiente ? (
              <div className="max-w-[34rem] rounded-lg bg-crema px-5 py-5">
                <p>{dic.compra.esperando}</p>
                <Link href={`/${idioma}/compras/${pendiente.id}`} className={`mt-4 ${boton}`}>
                  {dic.compra.verCompra}
                </Link>
              </div>
            ) : (
              <Link href={`/${idioma}/comprar/${curso.slug}`} className={boton}>
                {t.comprar}
              </Link>
            )}
          </div>
        </div>
      </div>

      {curso.modulos.some((m) => m.clases.length > 0) && (
        <section aria-labelledby="t-temario" className="mx-auto mt-14 max-w-3xl">
          <div className="puntada mb-10" aria-hidden="true" />
          <h2 id="t-temario" className="text-3xl font-medium">
            {t.temario}
          </h2>
          <div className="mt-6 space-y-8">
            {curso.modulos
              .filter((m) => m.clases.length > 0)
              .map((m, mi) => (
                <div key={m.id}>
                  <h3 className="text-xl font-medium">
                    <span className="text-chocolate-suave">{completar(t.modulo, { n: mi + 1 })}: </span>
                    {enIdioma(m.titulo, idioma)}
                  </h3>
                  <ol className="mt-3 divide-y divide-dashed divide-chocolate/30 border-y border-dashed border-chocolate/30">
                    {m.clases.map((c) => {
                      const contenido = (
                        <>
                          <span>{enIdioma(c.titulo, idioma)}</span>
                          {c.minutos ? <span className="shrink-0 text-chocolate-suave tabular-nums">{c.minutos} min</span> : null}
                        </>
                      );
                      return (
                        <li key={c.id}>
                          {acceso.puede ? (
                            <Link
                              href={urlClase(c.id)} prefetch={false}
                              className="flex min-h-12 items-center justify-between gap-4 py-2 hover:underline hover:decoration-rosa hover:decoration-2 hover:underline-offset-4"
                            >
                              {contenido}
                            </Link>
                          ) : (
                            <p className="flex min-h-12 items-center justify-between gap-4 py-2">{contenido}</p>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
          </div>
          {!acceso.puede && <p className="mt-4 text-chocolate-suave">{t.bloqueada}</p>}
        </section>
      )}
    </main>
  );
}

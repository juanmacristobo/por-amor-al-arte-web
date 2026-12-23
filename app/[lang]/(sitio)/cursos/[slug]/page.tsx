import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accesoA } from "@/lib/acceso";
import { usuarioActual } from "@/lib/admin";
import { compraPendiente } from "@/lib/compras";
import { clasesEnOrden, enIdioma, leerCursoPorSlug, resumenCurso, type CursoCompleto } from "@/lib/cursos";
import { completar, formatearPrecio } from "@/lib/formato";
import type { Idioma } from "@/lib/idiomas";
import { urlPortada } from "@/lib/patrones";
import { getDiccionario, idiomaActual } from "../../../diccionarios";
import { Volver } from "../../../componentes/PaginaInterna";
import { botonPrincipal } from "../../../componentes/PantallaAviso";
import { BotonEntrar } from "../../../componentes/Sesion";
import { Banderin } from "../../../componentes/TarjetaPatron";
import { textoDuracion } from "../../../componentes/TarjetaCurso";

type Props = PageProps<"/[lang]/cursos/[slug]">;

const textoEn = (curso: CursoCompleto, idioma: Idioma) => curso.textos[idioma] ?? curso.textos.es;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const curso = await leerCursoPorSlug((await params).slug);
  if (!curso || curso.estado !== "publicado") return { title: dic.sitio.titulo };
  const texto = textoEn(curso, idioma);
  return { title: `${texto?.titulo} | ${dic.sitio.titulo}`, description: texto?.descripcion.slice(0, 160) || dic.cursos.bajada };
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
    <main className="space-y-1.5 bg-white pb-1.5">
      <Volver href={`/${idioma}/cursos`}>{t.volver}</Volver>

      {curso.estado !== "publicado" && <p className="bg-arena px-4 py-3 text-center font-medium">{t.borrador}</p>}

      {/* Igual que en los patrones: la foto hasta el borde y el detalle al lado. */}
      <div className="grid gap-1.5 md:grid-cols-[42fr_58fr]">
        <div className="bg-lino">
          <div className="relative md:sticky md:top-[4.5rem]">
            {portada ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={portada} alt="" fetchPriority="high" className="aspect-[3/4] w-full object-cover md:max-h-[calc(100dvh-4.5rem)]" />
            ) : (
              <div className="aspect-[3/4] w-full bg-arena md:max-h-[calc(100dvh-4.5rem)]" />
            )}
            {curso.gratis && <Banderin texto={dic.patrones.gratis} />}
          </div>
        </div>

        <div className="bg-hilo px-4 py-8 sm:px-6 md:flex md:flex-col md:justify-center md:p-8 lg:px-14 lg:py-12">
          <h1 className="text-4xl leading-tight font-medium text-balance sm:max-md:text-5xl lg:text-5xl">{texto?.titulo}</h1>
          {cantidad > 0 && <p className="mt-3 text-xl text-musgo-suave">{textoDuracion(dic, cantidad, minutos)}</p>}
          {curso.dificultad && <p className="mt-1 text-musgo-suave">{dic.patrones.dificultad[curso.dificultad]}</p>}

          {!curso.gratis && curso.precioArsCentavos !== null && curso.precioUsdCentavos !== null && (
            <p className="mt-4 text-2xl">
              {formatearPrecio(curso.precioArsCentavos / 100, "ARS", idioma)}
              <span className="text-musgo-suave"> / {formatearPrecio(curso.precioUsdCentavos / 100, "USD", idioma)}</span>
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
                <Link href={urlClase(primera.id)} prefetch={false} className={botonPrincipal}>
                  {t.empezar}
                </Link>
              )
            ) : acceso.motivo === "sin-sesion" && curso.gratis ? (
              <div className="max-w-[38rem] bg-rubor px-5 py-5">
                <p>{t.entrarParaVer}</p>
                <BotonEntrar className={`mt-4 ${botonPrincipal}`}>{t.entrar}</BotonEntrar>
              </div>
            ) : pendiente ? (
              <div className="max-w-[38rem] bg-lino px-5 py-5">
                <p>{dic.compra.esperando}</p>
                <Link href={`/${idioma}/compras/${pendiente.id}`} className={`mt-4 ${botonPrincipal}`}>
                  {dic.compra.verCompra}
                </Link>
              </div>
            ) : (
              <Link href={`/${idioma}/comprar/${curso.slug}`} className={botonPrincipal}>
                {t.comprar}
              </Link>
            )}
          </div>
        </div>
      </div>

      {curso.modulos.some((m) => m.clases.length > 0) && (
        <section aria-labelledby="t-temario" className="bg-lino px-4 py-10 sm:px-6 sm:py-14">
          <h2 id="t-temario" className="letra text-center text-5xl text-balance sm:text-6xl">
            {t.temario}
          </h2>
          <div className="mx-auto mt-8 max-w-3xl space-y-8 bg-hilo px-5 py-7 sm:px-10 sm:py-9">
            {curso.modulos
              .filter((m) => m.clases.length > 0)
              .map((m, mi) => (
                <div key={m.id}>
                  <h3 className="text-xl font-medium">
                    <span className="text-musgo-suave">{completar(t.modulo, { n: mi + 1 })}: </span>
                    {enIdioma(m.titulo, idioma)}
                  </h3>
                  <ol className="mt-3 divide-y divide-arena border-y border-arena">
                    {m.clases.map((c) => {
                      const contenido = (
                        <>
                          <span>{enIdioma(c.titulo, idioma)}</span>
                          {c.minutos ? <span className="shrink-0 text-musgo-suave tabular-nums">{c.minutos} min</span> : null}
                        </>
                      );
                      return (
                        <li key={c.id}>
                          {acceso.puede ? (
                            <Link
                              href={urlClase(c.id)}
                              prefetch={false}
                              className="flex min-h-12 items-center justify-between gap-4 py-2 hover:underline hover:decoration-cuarzo hover:decoration-2 hover:underline-offset-4"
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
            {!acceso.puede && <p className="text-musgo-suave">{t.bloqueada}</p>}
          </div>
        </section>
      )}
    </main>
  );
}

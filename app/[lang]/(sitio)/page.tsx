import Image from "next/image";
import { INSTAGRAM_URL, enlaceWhatsApp } from "@/lib/config";
import { leerAjustes } from "@/lib/ajustes";
import { CURSOS_DEMO, PATRONES_DEMO, POSTEOS_DEMO } from "@/lib/contenido-demo";
import { completar, formatearPrecio } from "@/lib/formato";
import { leerHorariosPublicos, type Horario } from "@/lib/horarios";
import { getDiccionario, idiomaActual } from "../diccionarios";
import { MarcoVintage } from "../componentes/MarcoVintage";

// Home de la Etapa 1. El contenido es de ejemplo (lib/contenido-demo.ts);
// desde la Etapa 2 sale de la base y lo carga María Silvina.
export default async function Inicio() {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  const { whatsapp } = await leerAjustes();
  const horarios = await leerHorariosPublicos();

  // "Hola María Silvina, quiero consultar por la clase del martes a las 14:00 en Oveja Reina."
  const mensajeClase = (h: Horario) => {
    const dia = dic.clases.dias[h.dia];
    return completar(dic.clases.mensajeClase, {
      dia: idioma === "en" ? dia : dia.toLocaleLowerCase(idioma),
      hora: h.hora,
      lugar: dic.clases.lugaresMensaje[h.lugar],
    });
  };

  return (
    <main>
      {/* Hero: el marco del logo como ventana a sus tejidos */}
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-8 pb-16 sm:px-6 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-12 md:pt-14 lg:pb-24">
        <MarcoVintage
          src="/fotos/granny-squares.jpg"
          alt={dic.hero.altFoto}
          className="mx-auto w-full max-w-[19rem] sm:max-w-[22rem] lg:order-2 lg:max-w-none"
        />
        <div className="text-center lg:text-left">
          <h1 className="text-[2.5rem] leading-[1.08] font-medium text-balance sm:text-5xl lg:text-[4rem]">
            {dic.hero.titulo}
          </h1>
          <p className="mx-auto mt-5 max-w-[34rem] text-xl text-chocolate-suave text-pretty lg:mx-0">
            {dic.hero.texto}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <a
              href="#patrones"
              className="inline-flex min-h-12 items-center rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave"
            >
              {dic.hero.verPatrones}
            </a>
            <a
              href="#cursos"
              className="inline-flex min-h-12 items-center rounded-full border-2 border-chocolate px-6 text-lg font-medium hover:bg-rubor"
            >
              {dic.hero.verCursos}
            </a>
          </div>
        </div>
      </section>

      <div className="puntada" aria-hidden="true" />

      {/* Patrones */}
      <section id="patrones" aria-labelledby="t-patrones" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Encabezado id="t-patrones" titulo={dic.patrones.titulo} bajada={dic.patrones.bajada} />
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {PATRONES_DEMO.map((p) => (
            <li key={p.slug}>
              <div className="relative">
                <Image
                  src={p.foto}
                  alt={p.alt[idioma]}
                  width={p.ancho}
                  height={p.alto}
                  sizes="(min-width: 1024px) 22vw, 45vw"
                  className="aspect-[4/5] w-full rounded-md object-cover"
                />
                {p.gratis && <Banderin texto={dic.patrones.gratis} />}
              </div>
              <h3 className="mt-3 text-xl leading-tight font-medium">{p.nombre[idioma]}</h3>
              <p className="mt-1 text-base text-chocolate-suave">{dic.patrones.dificultad[p.dificultad]}</p>
              {!p.gratis && p.precioArs && p.precioUsd && (
                <p className="mt-1 text-base">
                  {formatearPrecio(p.precioArs, "ARS", idioma)}
                  <span className="text-chocolate-suave"> / {formatearPrecio(p.precioUsd, "USD", idioma)}</span>
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <div className="puntada" aria-hidden="true" />

      {/* Cursos grabados */}
      <section id="cursos" aria-labelledby="t-cursos" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Encabezado id="t-cursos" titulo={dic.cursos.titulo} bajada={dic.cursos.bajada} />
        <ul className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-12">
          {CURSOS_DEMO.map((c) => (
            <li key={c.slug} className="grid grid-cols-[7.5rem_1fr] items-start gap-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <Image
                src={c.foto}
                alt={c.alt[idioma]}
                width={c.ancho}
                height={c.alto}
                sizes="(min-width: 640px) 11rem, 7.5rem"
                className="aspect-[3/4] w-full rounded-md object-cover"
              />
              <div>
                <h3 className="text-2xl leading-tight font-medium">{c.nombre[idioma]}</h3>
                <p className="mt-2 text-chocolate-suave">{c.resumen[idioma]}</p>
                <p className="mt-3 text-base">
                  {completar(dic.cursos.clases, { n: c.clases })},{" "}
                  {completar(dic.cursos.duracion, { h: Math.floor(c.minutos / 60), m: c.minutos % 60 })}
                </p>
                <p className="mt-1 text-base">
                  {formatearPrecio(c.precioArs, "ARS", idioma)}
                  <span className="text-chocolate-suave"> / {formatearPrecio(c.precioUsd, "USD", idioma)}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Clases presenciales: la agenda sobre las rayas del logo */}
      <section id="clases" aria-labelledby="t-clases" className="rayas py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-lg border-2 border-chocolate bg-hilo px-5 py-8 sm:px-10">
            <Encabezado id="t-clases" titulo={dic.clases.titulo} bajada={dic.clases.bajada} />
            {horarios.length === 0 ? (
              <p className="mt-8 text-pretty">{dic.clases.sinHorarios}</p>
            ) : (
              <ul className="mt-8">
                {horarios.map((h, i) => (
                  <li
                    key={h.id}
                    className={
                      "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[9rem_1fr_auto_auto]" +
                      (i > 0 ? " border-t border-dashed border-chocolate/40" : "")
                    }
                  >
                    <p className="text-xl font-medium">
                      {dic.clases.dias[h.dia]} {h.hora}
                    </p>
                    <p className="order-3 text-chocolate-suave sm:order-none">{dic.clases.lugares[h.lugar]}</p>
                    <p
                      className={
                        "justify-self-end rounded-full px-3 py-0.5 text-base " +
                        (h.hayCupo ? "bg-menta/45" : "bg-crema text-chocolate-suave")
                      }
                    >
                      {h.hayCupo ? dic.clases.hayCupo : dic.clases.completo}
                    </p>
                    <a
                      href={enlaceWhatsApp(whatsapp, mensajeClase(h))}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${dic.clases.consultarClase}: ${dic.clases.dias[h.dia]} ${h.hora}, ${dic.clases.lugares[h.lugar]}`}
                      className="order-4 inline-flex min-h-11 items-center justify-self-end rounded-full px-3 font-medium underline decoration-rosa decoration-2 underline-offset-4 hover:bg-rubor sm:order-none"
                    >
                      {dic.clases.consultarClase}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <a
              href={enlaceWhatsApp(whatsapp, dic.clases.mensaje)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-12 items-center rounded-full bg-chocolate px-6 text-lg font-medium text-hilo hover:bg-chocolate-suave"
            >
              {dic.clases.consultar}
            </a>
          </div>
        </div>
      </section>

      {/* Sobre mí */}
      <section id="sobre-mi" aria-labelledby="t-sobre-mi" className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-14">
          <Image
            src="/fotos/maria-silvina.jpg"
            alt={dic.sobreMi.altFoto}
            width={360}
            height={640}
            sizes="18rem"
            className="mx-auto aspect-[3/4] w-full max-w-[16rem] rounded-t-full border-2 border-chocolate object-cover object-top p-1.5 md:max-w-none"
          />
          <div>
            <h2 id="t-sobre-mi" className="text-4xl font-medium sm:text-5xl">
              {dic.sobreMi.titulo}
            </h2>
            <p className="mt-2 text-2xl italic text-chocolate-suave">María Silvina</p>
            <div className="mt-6 max-w-[36rem] space-y-4 text-pretty">
              {dic.sobreMi.parrafos.map((texto) => (
                <p key={texto}>{texto}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="puntada" aria-hidden="true" />

      {/* Instagram (fijo hasta la Etapa 10) */}
      <section aria-labelledby="t-instagram" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="t-instagram" className="text-4xl font-medium sm:text-5xl">
            {dic.instagram.titulo}
          </h2>
          <a
            href={INSTAGRAM_URL}
            className="inline-flex min-h-11 items-center text-lg underline decoration-rosa decoration-2 underline-offset-4 hover:decoration-chocolate"
          >
            {dic.instagram.seguir}
          </a>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {POSTEOS_DEMO.map((p) => (
            <li key={p.url}>
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="block rounded-md">
                <Image
                  src={p.foto}
                  alt={`${p.alt[idioma]}. ${dic.instagram.verPosteo}`}
                  width={360}
                  height={640}
                  sizes="(min-width: 768px) 22vw, 45vw"
                  className="aspect-[4/5] w-full rounded-md object-cover hover:opacity-90"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* Newsletter (se conecta en la Etapa 9) */}
      <section aria-labelledby="t-newsletter" className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
        <div className="rounded-lg bg-rubor px-5 py-10 sm:px-10">
          <h2 id="t-newsletter" className="text-3xl font-medium sm:text-4xl">
            {dic.newsletter.titulo}
          </h2>
          <p className="mt-2 text-chocolate-suave">{dic.newsletter.texto}</p>
          <form className="mt-6 flex max-w-xl flex-col gap-3 sm:flex-row" aria-describedby="nota-newsletter">
            <label htmlFor="email-newsletter" className="sr-only">
              {dic.newsletter.etiqueta}
            </label>
            <input
              id="email-newsletter"
              type="email"
              name="email"
              autoComplete="email"
              placeholder={dic.newsletter.placeholder}
              disabled
              className="min-h-12 flex-1 rounded-full border-2 border-chocolate/50 bg-hilo px-5 text-base disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled
              className="min-h-12 rounded-full bg-chocolate px-6 text-lg font-medium text-hilo disabled:cursor-not-allowed disabled:opacity-60"
            >
              {dic.newsletter.boton}
            </button>
          </form>
          <p id="nota-newsletter" className="mt-3 text-base text-chocolate-suave">
            {dic.newsletter.pronto}
          </p>
        </div>
      </section>
    </main>
  );
}

function Encabezado({ id, titulo, bajada }: { id: string; titulo: string; bajada: string }) {
  return (
    <div className="max-w-[40rem]">
      <h2 id={id} className="text-4xl font-medium sm:text-5xl">
        {titulo}
      </h2>
      <p className="mt-3 text-chocolate-suave text-pretty">{bajada}</p>
    </div>
  );
}

// Banderín menta como los de la portada: marca los patrones gratis.
function Banderin({ texto }: { texto: string }) {
  return (
    <span className="absolute top-0 left-3 bg-menta px-2.5 pt-1.5 pb-4 text-base font-medium [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]">
      {texto}
    </span>
  );
}

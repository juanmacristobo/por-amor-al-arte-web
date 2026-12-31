import Image from "next/image";
import Link from "next/link";
import { INSTAGRAM_URL, WHATSAPP_OVEJA_REINA, enlaceWhatsApp } from "@/lib/config";
import { leerAjustes } from "@/lib/ajustes";
import { POSTEOS_DEMO } from "@/lib/contenido-demo";
import { listarCursosPublicos } from "@/lib/cursos";
import { getDB } from "@/lib/db";
import { posteosGuardados, urlFoto } from "@/lib/instagram";
import { completar } from "@/lib/formato";
import { leerHorariosPublicos, type Horario } from "@/lib/horarios";
import { listarPatronesPublicos } from "@/lib/patrones";
import { getDiccionario, idiomaActual } from "../diccionarios";
import { BolsaConOvillo, FlorCrochet, LogoRed, Ovillo, OvilloPregunta, PantallaConOvillo } from "../componentes/iconos";
import { Ondas } from "../componentes/Ondas";
import { botonPrincipal, botonSecundario } from "../componentes/PantallaAviso";
import { Carrusel } from "../componentes/Carrusel";
import { TarjetaPatron } from "../componentes/TarjetaPatron";
import { TarjetaCurso } from "../componentes/TarjetaCurso";

// Las frases grandes de la portada, "Sobre mí", las clases y los beneficios, siempre iguales entre sí.
const FRASE = "text-2xl leading-snug min-[1440px]:text-[min(1.7vw,1.75rem)]";

// La portada son bloques de color de lado a lado, separados por una línea blanca finita.
export default async function Inicio() {
  const idioma = await idiomaActual();
  const dic = await getDiccionario();
  // Las consultas salen juntas: una detrás de otra, la página tardaba la suma de todas.
  const [{ whatsapp }, horarios, patrones, cursos, guardados] = await Promise.all([
    leerAjustes(),
    leerHorariosPublicos(),
    listarPatronesPublicos(idioma, 4),
    listarCursosPublicos(idioma, 4),
    getDB().then(posteosGuardados),
  ]);
  // Los últimos posteos, o los fijos si la cuenta todavía no está conectada.
  const posteos =
    guardados.length > 0
      ? guardados.map((p) => ({ url: p.url, foto: urlFoto(p.id), alt: p.texto }))
      : POSTEOS_DEMO.map((p) => ({ url: p.url, foto: p.foto, alt: p.alt[idioma] }));

  // "Hola, Silvina! Quiero consultar por las clases de los lunes a las 9:30 en zona Terrada 2500."
  // Las clases en Oveja Reina se consultan al WhatsApp de ese lugar, y el mensaje aclara de quién son.
  const horasClase = (h: Horario) => (h.horaFin ? completar(dic.clases.deHasta, { hora: h.hora, fin: h.horaFin }) : h.hora);
  const enlaceClase = (h: Horario) => {
    const enOveja = h.lugar === "oveja_reina";
    const mensaje = completar(enOveja ? dic.clases.mensajeClaseOveja : dic.clases.mensajeClase, {
      dia: dic.clases.diasMensaje[h.dia],
      hora: h.hora,
      lugar: dic.clases.lugaresMensaje[h.lugar],
    });
    return enlaceWhatsApp(enOveja ? WHATSAPP_OVEJA_REINA : whatsapp, mensaje);
  };

  return (
    <main className="space-y-1.5 bg-white pb-1.5">
      <section className="grid gap-1.5 md:min-h-[32rem] md:grid-cols-2 lg:min-h-[35rem]">
        <div className="relative grid place-items-center overflow-hidden bg-rubor px-5 pt-16 pb-32 text-center md:pb-24 lg:px-6 lg:py-14">
          <Ondas fondo="portada" />
          {/* Los renglones de las dos frases vienen cortados en el diccionario (\n); valen desde
              1440 px, donde entran. El tamaño acompaña el ancho del bloque para que no se corten antes. */}
          <div className={`relative max-w-[34rem] min-[1440px]:max-w-none min-[1440px]:whitespace-pre-line ${FRASE}`}>
            <h1>
              <span className="letra block text-[clamp(2.3rem,11.8vw,3.4rem)] sm:max-md:text-7xl md:max-lg:text-[2.9rem] lg:text-[4rem] xl:text-[4.85rem]">{dic.hero.titulo}</span>{" "}
              <span className="mt-4 block text-balance">{dic.hero.frase}</span>
            </h1>
            <p className="mt-4 text-balance text-musgo-suave">{dic.hero.texto}</p>
          </div>
        </div>
        <div className="relative aspect-[5/4] sm:max-md:aspect-[16/9] md:aspect-auto">
          <picture>
            <source
              type="image/avif"
              srcSet="/fotos/granny-squares-540.avif 540w, /fotos/granny-squares-912.avif 912w"
              sizes="(min-width: 768px) 50vw, 100vw"
            />
            <img
              src="/fotos/granny-squares.jpg"
              alt={dic.hero.altFoto}
              fetchPriority="high"
              className="absolute inset-0 size-full object-cover"
            />
          </picture>
        </div>
      </section>

      <section id="sobre-mi" aria-labelledby="t-sobre-mi" className="scroll-mt-[4.4rem] grid gap-1.5 md:min-h-[29rem] md:grid-cols-[37fr_63fr] lg:min-h-[33rem] lg:grid-cols-[calc(37%+85px)_1fr]">
        <div className="grid place-items-center bg-arena px-5 py-14 text-center sm:px-10 xl:px-6">
          <div className="max-w-[36rem] xl:max-w-[47rem]">
            <Titulo id="t-sobre-mi">{dic.sobreMi.titulo}</Titulo>
            <p className={`mt-4 text-balance ${FRASE}`}>{dic.sobreMi.frase}</p>
            <p className={`mt-4 text-balance ${FRASE}`}>{dic.sobreMi.texto}</p>
            {/* En PC la letra acompaña el ancho de la pantalla, para que las dos columnas entren sin cortar renglones. */}
            <ul className="mx-auto mt-7 grid w-fit gap-x-[3.25rem] gap-y-3 text-left text-xl xl:grid-cols-[auto_auto] xl:text-[clamp(1.1875rem,1.5vw,1.375rem)]">
              {dic.sobreMi.lista.map((texto) => (
                <li key={texto} className="flex items-center gap-3">
                  <Ovillo className="size-[1.6em] shrink-0" />
                  <span className="text-balance">{texto}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {/* En PC y tablet la foto va a la izquierda. En celular queda abajo del texto, para que no
            aparezca pegada a la foto de la portada. */}
        <div className="relative aspect-[4/5] sm:max-md:aspect-square md:order-first md:aspect-auto">
          <Image
            src="/fotos/silvina.webp"
            alt={dic.sobreMi.altFoto}
            fill
            sizes="(min-width: 768px) 45vw, 100vw"
            className="object-cover object-[50%_24%]"
          />
        </div>
      </section>

      <section id="clases" aria-labelledby="t-clases" className="scroll-mt-[4.4rem] grid gap-1.5 md:min-h-[29rem] md:grid-cols-[53fr_47fr]">
        <div className="relative aspect-[4/3] sm:max-md:aspect-[16/9] md:order-last md:aspect-auto">
          <Image
            src="/fotos/vinchas-chenille.webp"
            alt=""
            fill
            sizes="(min-width: 768px) 47vw, 100vw"
            className="object-cover object-[50%_65%]"
          />
        </div>
        <div className="sobre-oscuro grid place-items-center bg-chenille px-4 py-14 text-hilo sm:px-10 xl:px-6">
          <div className="@container w-full text-center">
            <Titulo id="t-clases">{dic.clases.titulo}</Titulo>
            {/* En el diccionario, una línea en blanco separa párrafos y un salto simple corta el renglón solo en PC. */}
            {dic.clases.bajada.split("\n\n").map((parrafo) => (
              <p key={parrafo} className={`mx-auto mt-4 max-w-[45rem] text-balance xl:whitespace-pre-line ${FRASE}`}>
                {parrafo}
              </p>
            ))}
            {horarios.length === 0 ? (
              <p className="mt-6 text-pretty">{dic.clases.sinHorarios}</p>
            ) : (
              <ul className="mx-auto mt-6 grid max-w-[36rem] grid-cols-[1fr_auto] gap-x-4 text-left @lg:grid-cols-[1fr_auto_auto] @[41rem]:max-w-[45rem] @[41rem]:grid-cols-[repeat(4,auto)] @[41rem]:justify-between">
                {horarios.map((h, i) => (
                  <li
                    key={h.id}
                    className={
                      "col-span-full grid grid-cols-subgrid items-center py-2.5" + (i > 0 ? " border-t border-hilo/35" : "")
                    }
                  >
                    {/* Con lugar de sobra son cuatro columnas. Si no entran, la dirección va debajo del horario;
                        y en el celular, además, "Hay lugar" queda arriba de "Consultar". */}
                    <div className="row-span-2 @lg:row-span-1 @[41rem]:contents">
                      <p className="text-xl font-medium">
                        {dic.clases.dias[h.dia]} {horasClase(h)}
                      </p>
                      <p className="text-balance">{dic.clases.lugares[h.lugar]}</p>
                    </div>
                    <span
                      className={
                        "rounded-full px-2.5 text-center text-base text-musgo text-shadow-none " +
                        (h.hayCupo ? "bg-salvia" : "bg-arena")
                      }
                    >
                      {h.hayCupo ? dic.clases.hayCupo : dic.clases.completo}
                    </span>
                    <a
                      href={enlaceClase(h)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${dic.clases.consultarClase}: ${dic.clases.dias[h.dia]} ${horasClase(h)}, ${dic.clases.lugares[h.lugar]}`}
                      className="col-start-2 inline-flex min-h-11 items-center justify-center rounded-full px-3 font-medium underline @lg:col-start-3 @[41rem]:col-start-4 decoration-rosa decoration-2 underline-offset-4 hover:bg-musgo"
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
              className="mt-6 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-hilo px-6 text-lg font-medium text-musgo text-shadow-none hover:bg-rosa"
            >
              <LogoRed red="whatsapp" className="size-5" />
              {dic.clases.consultar}
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="t-beneficios" className="@container relative grid place-items-center bg-rubor py-24 md:py-16 lg:min-h-[26rem]">
        {/* La puntilla va a los costados; en celular, girada, arriba y abajo. */}
        <div aria-hidden="true" className="guarda absolute top-0 left-0 w-16.5 max-md:h-[100cqw] max-md:origin-top-left max-md:translate-x-[100cqw] max-md:rotate-90 md:h-full" />
        <div aria-hidden="true" className="guarda absolute bottom-0 w-16.5 max-md:left-0 max-md:h-[100cqw] max-md:origin-bottom-left max-md:translate-x-[100cqw] max-md:-rotate-90 md:right-0 md:h-full md:-scale-x-100" />
        <div className="px-5 md:px-20">
          <Titulo id="t-beneficios" className="text-center">
            {dic.beneficios.titulo}
          </Titulo>
          <ul className={`mx-auto mt-8 w-fit gap-x-14 lg:columns-2 ${FRASE}`}>
            {dic.beneficios.lista.map((texto) => (
              <li key={texto} className="flex break-inside-avoid gap-3 py-1.5">
                <FlorCrochet className="h-[1lh] w-[1.2em] shrink-0" />
                {texto}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Tres cuadrados iguales: personalizadas, la foto y virtuales. */}
      <div className="grid gap-1.5 lg:grid-cols-3">
        {/* Lugar de la foto, que Juanma va a pasar más adelante. Cuando llegue, va un <Image fill> como el de las clases presenciales. */}
        <div className="order-2 grid aspect-[4/3] place-items-center bg-lino sm:max-lg:aspect-[16/9] lg:aspect-auto min-[1360px]:aspect-square">
          <PantallaConOvillo className="w-[min(60%,17rem)]" />
        </div>
        {[
          { id: "clases-personalizadas", orden: "order-1", ...dic.personalizadas },
          { id: "clases-virtuales", orden: "order-3", ...dic.virtuales },
        ].map(({ id, orden, titulo, texto, coordinar, mensaje }) => (
          <section
            key={id}
            id={id}
            aria-labelledby={`t-${id}`}
            className={`${orden} scroll-mt-[4.4rem] grid place-items-center bg-salvia px-4 py-14 text-center sm:px-10 lg:px-6 lg:py-6 min-[1360px]:aspect-square`}
          >
            <div>
              <Titulo id={`t-${id}`}>{titulo}</Titulo>
              <p className={`mx-auto mt-4 max-w-[36rem] text-balance min-[1440px]:whitespace-pre-line ${FRASE}`}>{texto}</p>
              <a
                href={enlaceWhatsApp(whatsapp, mensaje)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${coordinar}: ${titulo}`}
                className={`mt-7 gap-2.5 ${botonPrincipal}`}
              >
                <LogoRed red="whatsapp" className="size-5" />
                {coordinar}
              </a>
            </div>
          </section>
        ))}
      </div>

      <section aria-labelledby="t-instagram" className="bg-hilo overflow-x-clip px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <Titulo id="t-instagram" className="text-center">
            {dic.instagram.titulo}
          </Titulo>
          <Carrusel
            anterior={dic.instagram.anterior}
            siguiente={dic.instagram.siguiente}
            etiqueta={dic.instagram.titulo}
            fotos={posteos.map((p) => ({
              url: p.url,
              foto: p.foto,
              alt: p.alt ? `${p.alt}. ${dic.instagram.verPosteo}` : dic.instagram.verPosteo,
            }))}
          />
          <p className="mt-8 text-center">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={`${botonSecundario} gap-2.5`}>
              <LogoRed red="instagram" className="size-5" />
              {dic.instagram.seguir}
            </a>
          </p>
        </div>
      </section>

      <section id="patrones" aria-labelledby="t-patrones" className="scroll-mt-[4.4rem] bg-lino px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <Encabezado id="t-patrones" titulo={dic.patrones.titulo} bajada={dic.patrones.bajada} />
          {patrones.length === 0 ? (
            <p className="mt-6 text-center">{dic.patrones.vacio}</p>
          ) : (
            <>
              {/* Con pocos patrones quedan centrados, en vez de dejar un hueco a la derecha. */}
              <ul className="mt-10 flex flex-wrap justify-center gap-x-4 gap-y-10 sm:gap-x-6">
                {patrones.map((p) => (
                  <li key={p.id} className="w-[calc(50%-0.5rem)] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]">
                    <TarjetaPatron patron={p} idioma={idioma} dic={dic} />
                  </li>
                ))}
              </ul>
              <p className="mt-10 text-center">
                <Link href={`/${idioma}/patrones`} className={botonSecundario}>
                  {dic.patrones.verTodos}
                </Link>
              </p>
            </>
          )}
        </div>
      </section>

      <section id="cursos" aria-labelledby="t-cursos" className="scroll-mt-[4.4rem] bg-hilo px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <Encabezado id="t-cursos" titulo={dic.cursos.titulo} bajada={dic.cursos.bajada} />
          {cursos.length === 0 ? (
            <p className="mt-6 text-center">{dic.cursos.vacio}</p>
          ) : (
            <>
              <ul className="mt-10 flex flex-wrap justify-center gap-10 lg:gap-12">
                {cursos.map((c) => (
                  <li key={c.id} className="w-full lg:w-[calc(50%-1.5rem)]">
                    <TarjetaCurso curso={c} idioma={idioma} dic={dic} />
                  </li>
                ))}
              </ul>
              <p className="mt-10 text-center">
                <Link href={`/${idioma}/cursos`} className={botonSecundario}>
                  {dic.cursos.verTodos}
                </Link>
              </p>
            </>
          )}
        </div>
      </section>

      <section id="como-comprar" aria-labelledby="t-como-comprar" className="scroll-mt-[4.4rem] rayas px-4 py-10 sm:px-6">
        {/* La línea de puntos de adentro es la del borde del logo. */}
        <div className="mx-auto max-w-6xl bg-hilo px-6 py-9 outline-2 -outline-offset-10 outline-cuarzo outline-dotted sm:px-12">
          <div className="flex flex-col items-center gap-x-5 sm:flex-row sm:justify-center">
            <BolsaConOvillo className="size-16 shrink-0" />
            <Titulo id="t-como-comprar" className="text-center">
              {dic.comoComprar.titulo}
            </Titulo>
          </div>
          <ol className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {dic.comoComprar.pasos.map((paso, i) => (
              <li key={paso.titulo}>
                <h3 className="flex items-baseline gap-2 text-2xl font-medium">
                  <span className="letra text-4xl">{i + 1}</span>
                  {paso.titulo}
                </h3>
                <p className="mt-1 text-pretty">{paso.texto}</p>
              </li>
            ))}
          </ol>
          <div className="mt-7 flex flex-col items-center justify-center gap-x-6 gap-y-4 border-t border-arena pt-6 text-center md:flex-row">
            <p className="text-pretty">{dic.comoComprar.encargos}</p>
            <a
              href={enlaceWhatsApp(whatsapp, dic.whatsapp.mensaje)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${botonPrincipal} shrink-0 gap-2.5`}
            >
              <LogoRed red="whatsapp" className="size-5" />
              {dic.comoComprar.escribir}
            </a>
          </div>
        </div>
      </section>

      <section id="preguntas" aria-labelledby="t-preguntas" className="scroll-mt-[4.4rem] grid gap-1.5 md:grid-cols-[37fr_63fr]">
        <div className="grid place-items-center bg-cuarzo px-5 py-10 text-center">
          <div>
            <OvilloPregunta className="mx-auto size-20" />
            <Titulo id="t-preguntas" className="mt-3">
              {dic.preguntas.titulo}
            </Titulo>
          </div>
        </div>
        <div className="bg-hilo px-5 py-6 sm:px-10 lg:py-9">
          {dic.preguntas.lista.map((p, i) => (
            <details key={p.pregunta} className={"group" + (i > 0 ? " border-t border-arena" : "")}>
              <summary className="flex min-h-13 cursor-pointer items-center justify-between gap-4 py-2 text-xl leading-snug font-medium">
                {p.pregunta}
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="w-4 shrink-0">
                  <path d="M2 8h12" />
                  <path d="M8 2v12" className="group-open:hidden" />
                </svg>
              </summary>
              <div className="pb-4 text-pretty">
                <p>{p.respuesta}</p>
                {p.verTerminos && (
                  <Link
                    href={`/${idioma}/terminos#devoluciones`}
                    className="inline-flex min-h-11 items-center underline decoration-cuarzo decoration-2 underline-offset-4"
                  >
                    {dic.legales.terminos}
                  </Link>
                )}
              </div>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}

function Titulo({ id, className = "", children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className={`letra text-5xl text-balance sm:text-6xl ${className}`}>
      {children}
    </h2>
  );
}

function Encabezado({ id, titulo, bajada }: { id: string; titulo: string; bajada: string }) {
  return (
    <div className="mx-auto max-w-[40rem] text-center">
      <Titulo id={id}>{titulo}</Titulo>
      <p className="mt-3 text-pretty">{bajada}</p>
    </div>
  );
}

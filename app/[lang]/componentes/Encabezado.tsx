import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { esAdmin } from "@/lib/admin";
import type { Idioma } from "@/lib/idiomas";
import type { Diccionario } from "../diccionarios";
import { Flecha, MenuDesplegable } from "./MenuDesplegable";
import { ListaIdiomas, SelectorIdioma } from "./SelectorIdioma";
import { BotonEntrar, BotonUsuario } from "./Sesion";

type Seccion = { href: string; texto: string };
type Props = { idioma: Idioma; dic: Diccionario; conSesion: boolean };

// El logo con el nombre a la izquierda y las secciones a la derecha. En celular y tablet
// las secciones van en el menú, porque al lado del nombre no entran.
export function Encabezado({ idioma, dic, conSesion }: Props) {
  const t = dic.nav;
  const patrones = { href: `/${idioma}/patrones`, texto: t.patrones };
  const cursos = { href: `/${idioma}/cursos`, texto: t.cursos };
  const presenciales = `/${idioma}#clases`;
  const virtuales = `/${idioma}#clases-virtuales`;
  // Lo que en PC va adentro de "Más".
  const resto = [
    { href: `/${idioma}#sobre-mi`, texto: t.sobreMi },
    { href: `/${idioma}#preguntas`, texto: dic.preguntas.titulo },
    { href: `/${idioma}#como-comprar`, texto: t.comoComprar },
    { href: `/${idioma}/contacto`, texto: dic.contacto.titulo },
    ...(conSesion ? [{ href: `/${idioma}/compras`, texto: t.misCompras }] : []),
  ];

  const enPC = "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 hover:bg-hilo";
  const enMenu = "flex min-h-12 items-center rounded-sm px-3 hover:bg-rubor";

  const items = (secciones: Seccion[], className: string) =>
    secciones.map((s) => (
      <li key={s.href}>
        <Link href={s.href} className={className}>
          {s.texto}
        </Link>
      </li>
    ));
  const panel = (
    <Suspense fallback={null}>
      <EnlacePanel idioma={idioma} texto={t.panel} className={enMenu} />
    </Suspense>
  );
  const desplegable = (texto: string, contenido: React.ReactNode) => (
    <li>
      <MenuDesplegable
        etiqueta={texto}
        claseBoton={`${enPC} cursor-pointer`}
        boton={
          <>
            {texto}
            <Flecha />
          </>
        }
      >
        <ul className="w-max min-w-44">{contenido}</ul>
      </MenuDesplegable>
    </li>
  );

  return (
    <header className="sticky top-0 z-30 bg-crudo pt-[env(safe-area-inset-top)]">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-musgo focus:px-4 focus:py-2 focus:text-hilo"
      >
        {t.saltar}
      </a>

      <div className="mx-auto flex max-w-[90rem] items-center gap-2 px-4 py-2 sm:px-6">
        <Link href={`/${idioma}`} aria-label={t.inicio} className="mr-auto flex min-w-0 items-center gap-2 rounded-full sm:gap-2.5">
          <Image src="/marca/logo-chico.webp" alt="" width={56} height={56} priority className="size-11 shrink-0 rounded-full sm:size-14" />
          <span className="letra pr-1 text-[min(5.2vw,1.65rem)] whitespace-nowrap max-[359px]:hidden sm:text-4xl lg:max-xl:text-3xl">{dic.sitio.titulo}</span>
        </Link>

        <nav aria-label={t.menu} className="hidden text-base tracking-wide uppercase lg:block">
          <ul className="flex items-center">
            {desplegable(
              t.clases,
              items(
                [
                  { href: presenciales, texto: t.presenciales },
                  { href: virtuales, texto: t.virtuales },
                ],
                enMenu,
              ),
            )}
            {desplegable(t.patronesYCursos, items([patrones, cursos], enMenu))}
            {desplegable(
              t.mas,
              <>
                {items(resto, enMenu)}
                {panel}
              </>,
            )}
          </ul>
        </nav>

        <div className="hidden text-base tracking-wide lg:block">
          <SelectorIdioma actual={idioma} etiqueta={t.idioma} />
        </div>

        {conSesion ? (
          <span className="inline-flex min-h-11 items-center">
            <BotonUsuario />
          </span>
        ) : (
          // En celular el texto va en dos renglones: en uno taparía el nombre.
          <BotonEntrar className="min-h-11 shrink-0 rounded-full bg-oliva-hondo px-4 text-base! font-medium! tracking-wide text-hilo uppercase hover:bg-musgo max-sm:max-w-24 max-sm:text-sm! max-sm:leading-tight! sm:px-5">
            {t.entrar}
          </BotonEntrar>
        )}

        <MenuDesplegable
          etiqueta={t.menu}
          className="-mr-2 lg:hidden"
          claseBoton="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-hilo"
          boton={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="size-7">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          }
        >
          <div className="w-max min-w-60 text-base tracking-wide uppercase">
            <ul>
              {/* Acá las dos clases van a la vista, con el nombre completo: sin otra lista adentro. */}
              {items(
                [
                  { href: presenciales, texto: dic.clases.titulo },
                  { href: virtuales, texto: dic.virtuales.titulo },
                  patrones,
                  cursos,
                  ...resto,
                ],
                enMenu,
              )}
              {panel}
            </ul>
            <div className="mt-2 border-t border-arena pt-2">
              <p className="px-3 text-musgo-suave">{t.idioma}</p>
              <ListaIdiomas actual={idioma} />
            </div>
          </div>
        </MenuDesplegable>
      </div>
    </header>
  );
}

async function EnlacePanel({ idioma, texto, className }: { idioma: Idioma; texto: string; className: string }) {
  if (!(await esAdmin())) return null;
  return (
    <li>
      <Link href={`/${idioma}/admin`} className={`${className} font-bold`}>
        {texto}
      </Link>
    </li>
  );
}

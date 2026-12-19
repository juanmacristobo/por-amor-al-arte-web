import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { esAdmin } from "@/lib/admin";
import type { Idioma } from "@/lib/idiomas";
import type { Diccionario } from "../diccionarios";
import { SelectorIdioma } from "./SelectorIdioma";

type Props = { idioma: Idioma; dic: Diccionario };

export function Encabezado({ idioma, dic }: Props) {
  const t = dic.nav;
  const secciones = [
    { href: `/${idioma}/patrones`, texto: t.patrones },
    { href: `/${idioma}/cursos`, texto: t.cursos },
    { href: `/${idioma}#clases`, texto: t.clases },
    { href: `/${idioma}#sobre-mi`, texto: t.sobreMi },
  ];

  return (
    <header className="sticky top-0 z-30 bg-hilo/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-chocolate focus:px-4 focus:py-2 focus:text-hilo"
      >
        {t.saltar}
      </a>

      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2 sm:px-6">
        <Link href={`/${idioma}`} aria-label={t.inicio} className="shrink-0 rounded-full">
          <Image
            src="/marca/logo.jpg"
            alt=""
            width={56}
            height={56}
            priority
            className="size-14 rounded-full ring-2 ring-rosa"
          />
        </Link>

        {/* Navegación de PC y tablet */}
        <nav aria-label={t.menu} className="hidden flex-1 md:block">
          <ul className="flex items-center gap-1 lg:gap-3">
            {secciones.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  className="inline-flex min-h-11 items-center rounded-full px-3 hover:bg-rubor"
                >
                  {s.texto}
                </a>
              </li>
            ))}
            <Show when="signed-in">
              <li>
                <Link href={`/${idioma}/compras`} className="inline-flex min-h-11 items-center rounded-full px-3 hover:bg-rubor">
                  {t.misCompras}
                </Link>
              </li>
            </Show>
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <div className="hidden sm:block">
            <SelectorIdioma actual={idioma} etiqueta={t.idioma} />
          </div>
          <Suspense fallback={null}>
            <EnlacePanel idioma={idioma} texto={t.panel} />
          </Suspense>
          <Suspense fallback={<span className="inline-block min-h-11 w-16" />}>
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button className="min-h-11 rounded-full border-2 border-chocolate px-4 font-medium hover:bg-chocolate hover:text-hilo">
                  {t.entrar}
                </button>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <span className="inline-flex min-h-11 items-center">
                <UserButton />
              </span>
            </Show>
          </Suspense>

          {/* Menú de celular: <details> funciona sin JavaScript y es accesible. */}
          <details className="group relative md:hidden">
            <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-3 font-medium hover:bg-rubor">
              {t.menu}
            </summary>
            <div className="absolute right-0 mt-2 w-56 rounded-lg border-2 border-chocolate bg-hilo p-2">
              <ul>
                {secciones.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      className="flex min-h-12 items-center rounded-md px-3 text-lg hover:bg-rubor"
                    >
                      {s.texto}
                    </a>
                  </li>
                ))}
                <Show when="signed-in">
                  <li>
                    <Link href={`/${idioma}/compras`} className="flex min-h-12 items-center rounded-md px-3 text-lg hover:bg-rubor">
                      {t.misCompras}
                    </Link>
                  </li>
                </Show>
              </ul>
              <div className="mt-2 border-t border-crema pt-2 sm:hidden">
                <SelectorIdioma actual={idioma} etiqueta={t.idioma} />
              </div>
            </div>
          </details>
        </div>
      </div>
      <div className="puntada" aria-hidden="true" />
    </header>
  );
}

async function EnlacePanel({ idioma, texto }: { idioma: Idioma; texto: string }) {
  if (!(await esAdmin())) return null;
  return (
    <Link
      href={`/${idioma}/admin`}
      className="inline-flex min-h-11 items-center rounded-full bg-rubor px-4 font-medium hover:bg-rosa-suave"
    >
      {texto}
    </Link>
  );
}

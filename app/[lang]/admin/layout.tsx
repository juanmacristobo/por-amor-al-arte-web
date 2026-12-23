import Image from "next/image";
import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { esAdmin } from "@/lib/admin";
import { Ondas } from "../componentes/Ondas";
import { idiomaActual } from "../diccionarios";
import { botonPrincipal } from "./estilos";
import { NavPanel } from "./NavPanel";

// Panel de administración. Es solo para María Silvina, así que está en español sin importar
// el idioma de la URL. Tiene los colores y las letras del sitio, con botones grandes para
// usarlo con el dedo en iPhone y iPad. Los números van todos a la misma altura ("lnum").
export const metadata = { title: "Panel | Por Amor al Arte", robots: { index: false } };

export default async function LayoutPanel({ children }: { children: React.ReactNode }) {
  const idioma = await idiomaActual();
  const admin = await esAdmin();

  return (
    <div lang="es" className="min-h-dvh [font-feature-settings:'kern','liga','lnum']">
      <header className="sticky top-0 z-30 bg-crudo pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-[90rem] items-center gap-2 px-4 py-2 sm:px-6">
          <Link href={`/${idioma}/admin`} aria-label="Inicio del panel" className="mr-auto flex items-center gap-2.5 rounded-full">
            <Image src="/marca/logo-chico.webp" alt="" width={56} height={56} className="size-11 shrink-0 rounded-full sm:size-14" />
            <span className="letra pr-1 text-3xl sm:text-4xl">Panel</span>
          </Link>
          {admin && <NavPanel idioma={idioma} forma="barra" />}
          <Link
            href={`/${idioma}`}
            className="inline-flex min-h-11 items-center rounded-full px-3 text-base tracking-wide uppercase underline decoration-cuarzo decoration-2 underline-offset-4 hover:bg-hilo"
          >
            Ver el sitio
          </Link>
          <Show when="signed-in">
            <span className="inline-flex min-h-11 items-center">
              <UserButton />
            </span>
          </Show>
        </div>
      </header>

      {admin ? (
        <>
          <NavPanel idioma={idioma} forma="bloques" />
          <main className="pb-[calc(3rem+env(safe-area-inset-bottom))]">{children}</main>
        </>
      ) : (
        <main className="relative grid min-h-[70dvh] place-items-center overflow-hidden bg-rubor px-4 py-16 text-center">
          <Ondas fondo="beneficios" />
          <div className="relative max-w-md">
            <h1 className="letra text-5xl text-balance sm:text-6xl">Panel de administración</h1>
            <Show when="signed-out">
              <p className="mt-4">Iniciá sesión con la cuenta de administradora.</p>
              <SignInButton mode="modal">
                <button className={`mt-6 ${botonPrincipal}`}>Iniciar sesión</button>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <p className="mt-4">Esta sección es solo para la administradora.</p>
            </Show>
          </div>
        </main>
      )}
    </div>
  );
}

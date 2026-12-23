import Image from "next/image";
import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { esAdmin } from "@/lib/admin";
import { idiomaActual } from "../diccionarios";
import { NavPanel } from "./NavPanel";

// Panel de administración. Es solo para María Silvina, así que está en español
// sin importar el idioma de la URL. Usa la letra del sistema (más legible en
// formularios) y botones grandes para usarlo con el dedo en iPhone y iPad.
export const metadata = { title: "Panel | Por Amor al Arte", robots: { index: false } };

export default async function LayoutPanel({ children }: { children: React.ReactNode }) {
  const idioma = await idiomaActual();
  const admin = await esAdmin();

  return (
    <div lang="es" className="min-h-dvh bg-hilo font-sans text-[17px] text-musgo [font-feature-settings:'kern','liga','lnum']">
      <header className="sticky top-0 z-30 border-b border-lino bg-hilo/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:px-6">
          <Link href={`/${idioma}/admin`} className="flex min-h-12 items-center gap-3 rounded-full pr-2">
            <Image src="/marca/logo.jpg" alt="" width={40} height={40} className="size-10 rounded-full ring-2 ring-cuarzo" />
            <span className="text-lg font-semibold">Panel</span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href={`/${idioma}`}
              className="inline-flex min-h-11 items-center rounded-full px-3 font-medium underline decoration-cuarzo decoration-2 underline-offset-4 hover:bg-rubor"
            >
              Ver el sitio
            </Link>
            <Show when="signed-in">
              <span className="inline-flex min-h-11 items-center">
                <UserButton />
              </span>
            </Show>
          </div>
        </div>
      </header>

      {admin ? (
        <div className="mx-auto max-w-6xl px-4 pb-[calc(3rem+env(safe-area-inset-bottom))] sm:px-6 lg:grid lg:grid-cols-[13rem_1fr] lg:gap-10">
          <NavPanel idioma={idioma} />
          <main className="pt-6 lg:pt-8">{children}</main>
        </div>
      ) : (
        <main className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold">Panel de administración</h1>
          <Show when="signed-out">
            <p className="mt-3">Iniciá sesión con la cuenta de administradora.</p>
            <SignInButton mode="modal">
              <button className="mt-6 min-h-12 rounded-full bg-oliva-hondo px-6 text-lg font-medium text-hilo hover:bg-musgo">
                Iniciar sesión
              </button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <p className="mt-3">Esta sección es solo para la administradora.</p>
          </Show>
        </main>
      )}
    </div>
  );
}

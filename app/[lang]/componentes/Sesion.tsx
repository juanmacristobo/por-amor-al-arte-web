"use client";

import { createContext, startTransition, Suspense, use, useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

// El código de Clerk (el servicio de login) pesa más que todo el resto del sitio, y casi todas las
// visitas son de gente que mira sin entrar. Por eso se descarga solo cuando hace falta: al tocar
// "Entrar", con la sesión iniciada o en el panel. Esto es nada más que la parte visible del login:
// quién puede ver cada cosa se decide siempre en el servidor (lib/admin.ts y lib/acceso.ts).
const cargarClerk = () => import("./ClerkDiferido");
const MarcoClerk = dynamic(() => cargarClerk().then((m) => m.MarcoClerk));
const MenuUsuario = dynamic(() => cargarClerk().then((m) => m.MenuUsuario), {
  loading: () => <span className="inline-block size-7" />,
});
const VentanaEntrar = dynamic(() => cargarClerk().then((m) => m.VentanaEntrar));

/** El panel usa los componentes de Clerk en todas sus páginas: ahí se carga siempre. */
export function ClerkEnElPanel({ children }: { children: React.ReactNode }) {
  const enElPanel = usePathname().split("/")[2] === "admin";
  return enElPanel ? <MarcoClerk>{children}</MarcoClerk> : children;
}

/** El círculo con la foto de la clienta, para manejar su cuenta y salir. */
export function BotonUsuario() {
  return <MenuUsuario />;
}

/** `volverA`: adónde va después de entrar. Sin eso, se queda en la misma página. */
export type PedidoEntrar = { volverA?: string };

type Contexto = { preparar: () => void; entrar: (volverA?: string) => void; abriendo: boolean };
const ContextoEntrar = createContext<Contexto | null>(null);

export function ProveedorEntrar({ conSesion, children }: { conSesion: boolean; children: React.ReactNode }) {
  const [montado, setMontado] = useState(false);
  const [pedido, setPedido] = useState<PedidoEntrar | null>(null);

  // Al volver de Google, o desde el link del email, Clerk agrega datos en la dirección
  // ("?__clerk_...") y los tiene que leer al cargar la página para terminar el login.
  useEffect(() => {
    if (!(window.location.search + window.location.hash).includes("__clerk")) return;
    startTransition(() => setMontado(true));
  }, []);

  const alAbrir = useCallback(() => setPedido(null), []);
  // Si no se pudo descargar (sin conexión, por ejemplo), se desmonta para poder probar de nuevo.
  const alFallar = useCallback(() => {
    setPedido(null);
    setMontado(false);
  }, []);
  const contexto = useMemo<Contexto>(
    () => ({
      preparar: () => setMontado(true),
      entrar: (volverA) => {
        setMontado(true);
        setPedido({ volverA });
      },
      abriendo: pedido !== null,
    }),
    [pedido],
  );

  return (
    <ContextoEntrar value={contexto}>
      {children}
      {montado && !conSesion && (
        <Suspense fallback={null}>
          <VentanaEntrar pedido={pedido} alAbrir={alAbrir} alFallar={alFallar} />
        </Suspense>
      )}
    </ContextoEntrar>
  );
}

type PropsBoton = { volverA?: string; className?: string; children: React.ReactNode };

/** Abre la ventana de Clerk para iniciar sesión. */
export function BotonEntrar({ volverA, className = "", children }: PropsBoton) {
  const contexto = use(ContextoEntrar);
  if (!contexto) throw new Error("BotonEntrar va adentro de ProveedorEntrar.");
  const { preparar, entrar, abriendo } = contexto;

  return (
    <button
      type="button"
      // Con el mouse encima o al llegar con el teclado ya se empieza a descargar, así abre más rápido.
      onPointerEnter={preparar}
      onFocus={preparar}
      onClick={() => entrar(volverA)}
      aria-busy={abriendo}
      className={`${className} aria-busy:cursor-progress`}
    >
      {children}
    </button>
  );
}

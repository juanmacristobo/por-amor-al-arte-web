"use client";

import { useEffect } from "react";
import { ClerkProvider, useAuth, useClerk, UserButton } from "@clerk/nextjs";
import type { PedidoEntrar } from "./Sesion";

// Todo lo que necesita el código de Clerk en el navegador. Se importa solo desde Sesion.tsx y
// en diferido: si se importa directo desde otro lado, vuelve a descargarse en todas las páginas.

export function MarcoClerk({ children }: { children: React.ReactNode }) {
  return <ClerkProvider>{children}</ClerkProvider>;
}

export function MenuUsuario() {
  return (
    <ClerkProvider>
      <UserButton />
    </ClerkProvider>
  );
}

type Props = { pedido: PedidoEntrar | null; alAbrir: () => void; alFallar: () => void };

export function VentanaEntrar(props: Props) {
  return (
    <ClerkProvider>
      <Abrir {...props} />
    </ClerkProvider>
  );
}

function Abrir({ pedido, alAbrir, alFallar }: Props) {
  const clerk = useClerk();
  const { isLoaded } = useAuth();
  const fallo = clerk.status === "error";

  useEffect(() => {
    if (fallo) {
      alFallar();
    } else if (pedido && isLoaded) {
      clerk.openSignIn({ forceRedirectUrl: pedido.volverA });
      alAbrir();
    }
  }, [clerk, pedido, isLoaded, fallo, alAbrir, alFallar]);

  return null;
}

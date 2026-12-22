"use client";

import { startTransition, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

// Compras cuyo aviso ya se mostró en esta pestaña.
const mostrados = new Set<number>();

/**
 * Muestra el aviso de «si todavía no lo abriste, podés arrepentirte». Al volver con el botón
 * «atrás», Next reutiliza la página guardada, que no sabe si en el medio se abrió el producto.
 * Por eso, si el aviso reaparece, se esconde hasta que el servidor contesta: si ya se abrió,
 * la página nueva llega sin él.
 */
export function AvisoAntesDeAbrir({ compraId, children }: { compraId: number; children: ReactNode }) {
  const router = useRouter();
  const [verificando, setVerificando] = useState(() => mostrados.has(compraId));

  useEffect(() => {
    mostrados.add(compraId);
    if (!verificando) return;
    // Los dos cambios se aplican juntos, cuando llega la respuesta.
    startTransition(() => {
      router.refresh();
      setVerificando(false);
    });
  }, [compraId, router, verificando]);

  // Lo mismo si lo abrió en otra pestaña, o si el navegador guardó la página entera.
  useEffect(() => {
    const actualizar = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const alRestaurar = (e: PageTransitionEvent) => {
      if (e.persisted) actualizar();
    };
    document.addEventListener("visibilitychange", actualizar);
    window.addEventListener("pageshow", alRestaurar);
    return () => {
      document.removeEventListener("visibilitychange", actualizar);
      window.removeEventListener("pageshow", alRestaurar);
    };
  }, [router]);

  return verificando ? null : children;
}

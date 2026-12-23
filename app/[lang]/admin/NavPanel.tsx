"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { FONDO, type Seccion } from "./estilos";

const SECCIONES: { id: Seccion; ruta: string; texto: string }[] = [
  { id: "inicio", ruta: "", texto: "Inicio" },
  { id: "pagos", ruta: "/pagos", texto: "Pagos" },
  { id: "horarios", ruta: "/horarios", texto: "Horarios" },
  { id: "patrones", ruta: "/patrones", texto: "Patrones" },
  { id: "cursos", ruta: "/cursos", texto: "Cursos" },
  { id: "ajustes", ruta: "/ajustes", texto: "Ajustes" },
];

// Las secciones, en bloques de color abajo del título de cada pantalla: todas a la vista, sin deslizar.
export function NavPanel() {
  const actual = usePathname();
  const base = `/${useParams<{ lang: string }>().lang}/admin`;

  return (
    <nav aria-label="Secciones del panel">
      <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {SECCIONES.map((s) => {
          const href = base + s.ruta;
          const activa = s.ruta === "" ? actual === base : actual.startsWith(href);
          return (
            <li key={s.id}>
              <Link
                href={href}
                aria-current={activa ? "page" : undefined}
                className={
                  "flex min-h-12 items-center justify-center text-base tracking-wide uppercase lg:min-h-14 lg:text-lg " +
                  (activa ? "bg-oliva-hondo font-medium text-hilo" : `${FONDO[s.id]} hover:underline hover:decoration-2 hover:underline-offset-4`)
                }
              >
                {s.texto}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

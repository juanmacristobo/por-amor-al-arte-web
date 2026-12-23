"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECCIONES = [
  { ruta: "", texto: "Inicio" },
  { ruta: "/pagos", texto: "Pagos" },
  { ruta: "/horarios", texto: "Horarios" },
  { ruta: "/patrones", texto: "Patrones" },
  { ruta: "/cursos", texto: "Cursos" },
  { ruta: "/ajustes", texto: "Ajustes" },
];

// En celular ocupa dos renglones: todas las secciones a la vista, sin deslizar. En PC, columna a la izquierda.
export function NavPanel({ idioma }: { idioma: string }) {
  const actual = usePathname();
  const base = `/${idioma}/admin`;

  return (
    <nav aria-label="Secciones del panel" className="-mx-4 border-b border-lino sm:-mx-6 lg:mx-0 lg:border-0 lg:pt-8">
      <ul className="flex flex-wrap gap-1.5 px-4 py-2.5 sm:px-6 lg:sticky lg:top-24 lg:flex-col lg:gap-1 lg:p-0">
        {SECCIONES.map((s) => {
          const href = base + s.ruta;
          const activa = s.ruta === "" ? actual === base : actual.startsWith(href);
          return (
            <li key={s.ruta} className="grow sm:grow-0">
              <Link
                href={href}
                aria-current={activa ? "page" : undefined}
                className={
                  "flex min-h-11 items-center justify-center rounded-lg px-3 font-medium sm:px-4 lg:min-h-12 lg:justify-start " +
                  (activa ? "bg-oliva-hondo text-hilo" : "bg-rubor hover:bg-rosa lg:bg-transparent lg:hover:bg-rubor")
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

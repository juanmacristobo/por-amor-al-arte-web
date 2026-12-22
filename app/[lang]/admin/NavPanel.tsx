"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECCIONES = [
  { ruta: "", texto: "Inicio" },
  { ruta: "/pagos", texto: "Pagos" },
  { ruta: "/horarios", texto: "Horarios" },
  { ruta: "/patrones", texto: "Patrones" },
  { ruta: "/cursos", texto: "Cursos" },
  { ruta: "/novedades", texto: "Novedades" },
  { ruta: "/ajustes", texto: "Ajustes" },
];

// En celular: fila de botones que se desliza de costado. En PC: columna a la izquierda.
export function NavPanel({ idioma }: { idioma: string }) {
  const actual = usePathname();
  const base = `/${idioma}/admin`;

  return (
    <nav aria-label="Secciones del panel" className="-mx-4 border-b border-crema sm:-mx-6 lg:mx-0 lg:border-0 lg:pt-8">
      <ul className="flex gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:flex-col lg:gap-1 lg:p-0">
        {SECCIONES.map((s) => {
          const href = base + s.ruta;
          const activa = s.ruta === "" ? actual === base : actual.startsWith(href);
          return (
            <li key={s.ruta} className="shrink-0">
              <Link
                href={href}
                aria-current={activa ? "page" : undefined}
                className={
                  "flex min-h-12 items-center rounded-full px-5 font-medium lg:rounded-lg lg:px-4 " +
                  (activa ? "bg-chocolate text-hilo" : "bg-rubor hover:bg-rosa-suave lg:bg-transparent lg:hover:bg-rubor")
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

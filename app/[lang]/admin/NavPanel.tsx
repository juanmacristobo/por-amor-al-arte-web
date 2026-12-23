"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FONDO, type Seccion } from "./estilos";

const SECCIONES: { id: Seccion; ruta: string; texto: string }[] = [
  { id: "inicio", ruta: "", texto: "Inicio" },
  { id: "pagos", ruta: "/pagos", texto: "Pagos" },
  { id: "horarios", ruta: "/horarios", texto: "Horarios" },
  { id: "patrones", ruta: "/patrones", texto: "Patrones" },
  { id: "cursos", ruta: "/cursos", texto: "Cursos" },
  { id: "ajustes", ruta: "/ajustes", texto: "Ajustes" },
];

// En PC las secciones van adentro del encabezado, como en el sitio ("barra"). En celular y tablet,
// en bloques de color abajo del encabezado, todas a la vista ("bloques"). Siempre se ve uno solo de los dos.
export function NavPanel({ idioma, forma }: { idioma: string; forma: "barra" | "bloques" }) {
  const actual = usePathname();
  const base = `/${idioma}/admin`;
  const barra = forma === "barra";

  return (
    <nav aria-label="Secciones del panel" className={barra ? "hidden lg:block" : "lg:hidden"}>
      <ul className={barra ? "flex items-center gap-0.5" : "grid grid-cols-3 gap-1.5 bg-white py-1.5 sm:grid-cols-6"}>
        {SECCIONES.map((s) => {
          const href = base + s.ruta;
          const activa = s.ruta === "" ? actual === base : actual.startsWith(href);
          return (
            <li key={s.id}>
              <Link
                href={href}
                aria-current={activa ? "page" : undefined}
                className={
                  "flex items-center text-base tracking-wide uppercase " +
                  (barra ? "min-h-11 rounded-full px-3 xl:px-4 " : "min-h-12 justify-center ") +
                  (activa ? "bg-oliva-hondo font-medium text-hilo" : barra ? "hover:bg-hilo" : `${FONDO[s.id]} hover:bg-salvia`)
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

import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { compras, horarios, productos } from "@/db/esquema";
import { asegurarAdmin } from "@/lib/admin";
import { contarArrepentimientos } from "@/lib/arrepentimientos";
import { getDB } from "@/lib/db";
import { estadoInstagram } from "@/lib/instagram";
import { Ondas } from "../componentes/Ondas";
import { idiomaActual } from "../diccionarios";
import { FONDO } from "./estilos";
import { MedidorEspacio } from "./MedidorEspacio";

// Avisos de lado a lado: todo el bloque se toca. Los que piden algo llevan el botón oscuro; el resto, un link.
const aviso = "flex flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-6 text-center sm:px-6 ";
const boton = "inline-flex min-h-12 items-center rounded-full px-6 text-lg font-semibold ";
const oscuro = boton + "bg-oliva-hondo text-hilo group-hover:bg-musgo";

// Inicio del panel: lo que necesita atención primero (pagos por confirmar)
// y un resumen de lo cargado.
export default async function InicioPanel() {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const db = await getDB();

  const [[pendientes], [patrones], [cursos], [horariosActivos]] = await Promise.all([
    db.select({ n: count() }).from(compras).where(eq(compras.estado, "pendiente")),
    db.select({ n: count() }).from(productos).where(eq(productos.tipo, "patron")),
    db.select({ n: count() }).from(productos).where(eq(productos.tipo, "curso")),
    db.select({ n: count() }).from(horarios).where(eq(horarios.activo, true)),
  ]);

  const instagram = await estadoInstagram(db);
  const arrepentidas = await contarArrepentimientos();

  const base = `/${idioma}/admin`;
  const resumen = [
    { texto: "Horarios activos", n: horariosActivos.n, href: `${base}/horarios`, fondo: FONDO.horarios },
    { texto: "Patrones cargados", n: patrones.n, href: `${base}/patrones`, fondo: FONDO.patrones },
    { texto: "Cursos cargados", n: cursos.n, href: `${base}/cursos`, fondo: FONDO.cursos },
  ];

  return (
    <div className="space-y-1.5 border-b-6 border-white bg-white">
      <div className="relative overflow-hidden bg-rubor px-4 py-10 text-center sm:py-14">
        <Ondas fondo="beneficios" />
        <h1 className="letra relative text-5xl text-balance sm:text-7xl">Hola, María Silvina</h1>
      </div>

      <Link href={`${base}/pagos`} className={"group " + aviso + (pendientes.n > 0 ? "bg-amber-300" : FONDO.pagos)}>
        <span className={pendientes.n > 0 ? "text-2xl font-bold" : ""}>
          {pendientes.n === 0
            ? "No hay pagos por confirmar."
            : pendientes.n === 1
              ? "1 pago espera tu confirmación"
              : `${pendientes.n} pagos esperan tu confirmación`}
        </span>
        <span className={pendientes.n > 0 ? oscuro : "font-medium underline decoration-2 underline-offset-4"}>Ver pagos</span>
      </Link>

      {arrepentidas > 0 && (
        <Link href={`${base}/pagos#arrepentimientos`} className={"group bg-red-700 text-white " + aviso}>
          <span>
            <span className="block text-2xl font-bold">
              {arrepentidas === 1 ? "1 pedido de arrepentimiento" : `${arrepentidas} pedidos de arrepentimiento`}
            </span>
            Respondé dentro de las 24 horas.
          </span>
          <span className={boton + "bg-white text-musgo group-hover:bg-rubor"}>Ver pedidos</span>
        </Link>
      )}

      {instagram.necesitaAtencion && (
        <Link href={`${base}/ajustes#instagram`} className={`group ${FONDO.ajustes} ${aviso}`}>
          <span className="text-xl font-bold">Los posteos de Instagram dejaron de actualizarse</span>
          <span className={oscuro}>Ver qué pasó</span>
        </Link>
      )}

      <ul className="grid gap-1.5 sm:grid-cols-3">
        {resumen.map((r) => (
          <li key={r.texto}>
            <Link
              href={r.href}
              className={`group flex h-full items-center justify-between gap-4 px-6 py-3 sm:flex-col-reverse sm:justify-center sm:gap-1 sm:py-10 ${r.fondo}`}
            >
              <span className="text-xl group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{r.texto}</span>
              <span className="letra text-5xl sm:text-7xl">{r.n}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="bg-hilo px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-md">
          <MedidorEspacio />
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { compras, horarios, productos } from "@/db/esquema";
import { asegurarAdmin } from "@/lib/admin";
import { contarArrepentimientos } from "@/lib/arrepentimientos";
import { getDB } from "@/lib/db";
import { estadoInstagram } from "@/lib/instagram";
import { idiomaActual } from "../diccionarios";
import { MedidorEspacio } from "./MedidorEspacio";

const aviso = "flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border-2 px-4 py-3 sm:px-5 ";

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
    { texto: "Patrones cargados", n: patrones.n, href: `${base}/patrones` },
    { texto: "Cursos cargados", n: cursos.n, href: `${base}/cursos` },
    { texto: "Horarios activos", n: horariosActivos.n, href: `${base}/horarios` },
  ];

  return (
    <section className="max-w-3xl">
      <h1 className="text-3xl font-semibold">Hola, María Silvina</h1>

      <Link
        href={`${base}/pagos`}
        className={"mt-5 " + aviso + (pendientes.n > 0 ? "border-amber-400 bg-amber-50" : "border-lino bg-white")}
      >
        <span className={pendientes.n > 0 ? "text-lg font-semibold" : ""}>
          {pendientes.n === 0
            ? "No hay pagos por confirmar."
            : pendientes.n === 1
              ? "1 pago espera tu confirmación"
              : `${pendientes.n} pagos esperan tu confirmación`}
        </span>
        <span className="shrink-0 font-medium underline underline-offset-4">Ver pagos</span>
      </Link>

      {arrepentidas > 0 && (
        <Link
          href={`${base}/pagos#arrepentimientos`}
          className={"mt-3 " + aviso + "border-red-500 bg-red-50"}
        >
          <span>
            <span className="block text-lg font-semibold">
              {arrepentidas === 1 ? "1 pedido de arrepentimiento" : `${arrepentidas} pedidos de arrepentimiento`}
            </span>
            Respondé dentro de las 24 horas.
          </span>
          <span className="shrink-0 font-medium underline underline-offset-4">Ver pedidos</span>
        </Link>
      )}

      {instagram.necesitaAtencion && (
        <Link
          href={`${base}/ajustes#instagram`}
          className={"mt-3 " + aviso + "border-rosa bg-white"}
        >
          <span className="font-semibold">Los posteos de Instagram dejaron de actualizarse</span>
          <span className="shrink-0 font-medium underline underline-offset-4">Ver qué pasó</span>
        </Link>
      )}

      <ul className="mt-8 divide-y-2 divide-lino border-y-2 border-lino">
        {resumen.map((r) => (
          <li key={r.texto}>
            <Link href={r.href} className="flex min-h-14 items-center justify-between gap-4 px-2 py-2 hover:bg-rubor">
              <span>{r.texto}</span>
              <span className="text-xl font-semibold tabular-nums">{r.n}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <MedidorEspacio />
      </div>
    </section>
  );
}

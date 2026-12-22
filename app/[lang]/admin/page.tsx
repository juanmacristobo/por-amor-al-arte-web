import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { compras, horarios, productos } from "@/db/esquema";
import { asegurarAdmin } from "@/lib/admin";
import { contarArrepentimientos } from "@/lib/arrepentimientos";
import { getDB } from "@/lib/db";
import { estadoInstagram } from "@/lib/instagram";
import { idiomaActual } from "../diccionarios";
import { MedidorEspacio } from "./MedidorEspacio";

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
    <section>
      <h1 className="text-3xl font-semibold">Hola, María Silvina</h1>

      <Link
        href={`${base}/pagos`}
        className={
          "mt-6 flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg px-5 py-4 " +
          (pendientes.n > 0 ? "bg-rosa" : "bg-rubor")
        }
      >
        <span className="text-lg font-medium">
          {pendientes.n === 0
            ? "No hay pagos esperando tu confirmación."
            : pendientes.n === 1
              ? "Hay 1 pago esperando tu confirmación."
              : `Hay ${pendientes.n} pagos esperando tu confirmación.`}
        </span>
        <span className="shrink-0 font-semibold underline underline-offset-4">Ver pagos</span>
      </Link>

      {arrepentidas > 0 && (
        <Link
          href={`${base}/pagos#arrepentimientos`}
          className="mt-3 flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border-2 border-red-500 bg-red-50 px-5 py-4"
        >
          <span className="text-lg font-medium">
            {arrepentidas === 1 ? "Hay 1 pedido de arrepentimiento." : `Hay ${arrepentidas} pedidos de arrepentimiento.`} Respondé
            dentro de las 24 horas.
          </span>
          <span className="shrink-0 font-semibold underline underline-offset-4">Ver pedidos</span>
        </Link>
      )}

      {instagram.necesitaAtencion && (
        <Link
          href={`${base}/ajustes#instagram`}
          className="mt-3 flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border-2 border-rosa bg-white px-5 py-4"
        >
          <span className="font-medium">Los posteos de Instagram dejaron de actualizarse.</span>
          <span className="shrink-0 font-semibold underline underline-offset-4">Ver qué pasó</span>
        </Link>
      )}

      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {resumen.map((r) => (
          <li key={r.texto}>
            <Link href={r.href} className="block rounded-lg border-2 border-crema px-5 py-4 hover:border-rosa">
              <span className="block text-4xl font-semibold tabular-nums">{r.n}</span>
              <span className="mt-1 block">{r.texto}</span>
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

import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { compras, horarios, productos } from "@/db/esquema";
import { asegurarAdmin } from "@/lib/admin";
import { contarArrepentimientos } from "@/lib/arrepentimientos";
import { contarPorMandar, primerasPendientes } from "@/lib/compras";
import { getDB } from "@/lib/db";
import { estadoInstagram } from "@/lib/instagram";
import { Ondas } from "../componentes/Ondas";
import { idiomaActual } from "../diccionarios";
import { FONDO, titulo2 } from "./estilos";
import { FranjaEstado } from "./FranjaEstado";
import { MedidorEspacio } from "./MedidorEspacio";
import { NavPanel } from "./NavPanel";
import { ResumenCompra } from "./pagos/ResumenCompra";

// Avisos de lado a lado: todo el bloque se toca. Los que piden algo llevan el botón oscuro; el resto, un link.
const aviso = "flex flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-6 text-center sm:px-6 ";
const boton = "inline-flex min-h-12 items-center rounded-full px-6 text-lg font-semibold ";

// Inicio del panel: lo que necesita atención primero (pagos por confirmar)
// y un resumen de lo cargado.
export default async function InicioPanel() {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const db = await getDB();

  const [[pendientes], [patrones], [cursos], [horariosActivos], primeras] = await Promise.all([
    db.select({ n: count() }).from(compras).where(eq(compras.estado, "pendiente")),
    db.select({ n: count() }).from(productos).where(eq(productos.tipo, "patron")),
    db.select({ n: count() }).from(productos).where(eq(productos.tipo, "curso")),
    db.select({ n: count() }).from(horarios).where(eq(horarios.activo, true)),
    primerasPendientes(3),
  ]);

  const instagram = await estadoInstagram(db);
  const [arrepentidas, porMandar] = await Promise.all([contarArrepentimientos(), contarPorMandar()]);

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
      <NavPanel />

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

      {porMandar > 0 && (
        <Link href={`${base}/pagos#mandar`} className={"group bg-sky-700 text-white " + aviso}>
          <span>
            <span className="block text-2xl font-bold">
              {porMandar === 1 ? "Falta mandar 1 patrón por email" : `Falta mandar ${porMandar} patrones por email`}
            </span>
            Compraron sin cuenta y ya confirmaste el pago.
          </span>
          <span className={boton + "bg-white text-musgo group-hover:bg-rubor"}>Mandar</span>
        </Link>
      )}

      {pendientes.n === 0 ? (
        <Link href={`${base}/pagos`} className={aviso + FONDO.pagos}>
          <span>No hay pagos por confirmar.</span>
          <span className="font-medium underline decoration-2 underline-offset-4">Ver pagos</span>
        </Link>
      ) : (
        <section aria-labelledby="t-pendientes" className="bg-hilo px-4 py-8 text-center sm:px-6">
          <h2 id="t-pendientes" className={`text-balance ${titulo2}`}>
            {pendientes.n === 1 ? "1 pago espera tu confirmación" : `${pendientes.n} pagos esperan tu confirmación`}
          </h2>
          <ul className="mx-auto mt-5 flex max-w-6xl flex-wrap justify-center gap-1.5 text-left">
            {primeras.map((c) => (
              <li key={c.id} className="w-full md:w-[calc(33.333%-0.25rem)]">
                <Link href={`${base}/pagos#compra-${c.id}`} className="block h-full bg-amber-100 hover:bg-amber-200">
                  <FranjaEstado
                    texto="Por confirmar"
                    detalle={c.avisoPagoEn ? "Avisó que pagó" : "Todavía no avisó"}
                    className="bg-amber-300"
                  />
                  <div className="px-4 pt-3 pb-4 sm:px-5">
                    <ResumenCompra compra={c} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={`${base}/pagos#pendientes`} className={`mt-5 ${boton} bg-oliva-hondo text-hilo hover:bg-musgo`}>
            Ver todos
          </Link>
        </section>
      )}

      {instagram.necesitaAtencion && (
        <Link href={`${base}/ajustes#instagram`} className={`group ${FONDO.ajustes} ${aviso}`}>
          <span className="text-xl font-bold">Los posteos de Instagram dejaron de actualizarse</span>
          <span className={boton + "bg-oliva-hondo text-hilo group-hover:bg-musgo"}>Ver qué pasó</span>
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

import Link from "next/link";

// Lo que comparten las páginas internas del sitio: el bloque del título, el link para volver
// y el estilo de los links. La portada tiene su propio diseño.

export const enlace = "underline decoration-cuarzo decoration-2 underline-offset-4 hover:decoration-musgo";
/** Para los links que van solos en un renglón: 44 px de alto, para tocarlos con el dedo. */
export const enlaceSuelto = `inline-flex min-h-11 items-center ${enlace}`;

/** Los campos de los formularios: 16 px de letra, para que Safari no haga zoom al tocarlos. */
export const campo =
  "mt-2 min-h-12 w-full rounded-md border-2 border-oliva bg-white px-4 text-base focus:border-musgo";

const FONDOS = { rubor: "bg-rubor", lino: "bg-lino" };

type PropsCabecera = {
  titulo: string;
  /** Rosado en los catálogos; arena clarito en compras, formularios y textos legales. */
  fondo?: keyof typeof FONDOS;
  /** Lo que va abajo del título: una bajada, el precio, el estado de la compra. */
  children?: React.ReactNode;
};

export function CabeceraPagina({ titulo, fondo = "lino", children }: PropsCabecera) {
  return (
    <div className={`px-4 py-9 text-center sm:px-6 sm:py-12 ${FONDOS[fondo]}`}>
      <div className="mx-auto max-w-[40rem]">
        <h1 className="letra text-5xl text-balance sm:text-6xl">{titulo}</h1>
        {children}
      </div>
    </div>
  );
}

/** El link de arriba de todo, alineado con el logo del encabezado. */
export function Volver({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <div className="bg-hilo pb-1">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6">
        <Link href={href} className={enlaceSuelto}>
          {children}
        </Link>
      </div>
    </div>
  );
}

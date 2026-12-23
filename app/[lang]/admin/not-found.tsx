import Link from "next/link";
import { idiomaActual } from "../diccionarios";
import { CabeceraPanel } from "./CabeceraPanel";
import { botonPrincipal } from "./estilos";

export default async function NoExisteEnElPanel() {
  const idioma = await idiomaActual();
  return (
    <CabeceraPanel titulo="Esto no está en el panel" seccion="inicio">
      <p className="mt-3">Puede que lo hayas borrado o que el link esté mal escrito.</p>
      <Link
        href={`/${idioma}/admin`}
        className={`mt-6 inline-flex items-center ${botonPrincipal}`}
      >
        Volver al panel
      </Link>
    </CabeceraPanel>
  );
}

import Link from "next/link";
import { idiomaActual } from "../diccionarios";

export default async function NoExisteEnElPanel() {
  const idioma = await idiomaActual();
  return (
    <section>
      <h1 className="text-3xl font-semibold">Esto no está en el panel</h1>
      <p className="mt-3">Puede que lo hayas borrado o que el link esté mal escrito.</p>
      <Link
        href={`/${idioma}/admin`}
        className="mt-6 inline-flex min-h-12 items-center rounded-full bg-oliva-hondo px-6 font-semibold text-hilo hover:bg-musgo"
      >
        Volver al panel
      </Link>
    </section>
  );
}

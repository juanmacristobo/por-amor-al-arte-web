import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { horarios } from "@/db/esquema";
import { asegurarAdmin } from "@/lib/admin";
import { getDB } from "@/lib/db";
import { idiomaActual } from "../../../diccionarios";
import { volver } from "../../estilos";
import { FormHorario } from "../FormHorario";

export default async function EditarHorario({ params }: PageProps<"/[lang]/admin/horarios/[id]">) {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const db = await getDB();
  const [horario] = await db.select().from(horarios).where(eq(horarios.id, id));
  if (!horario) notFound();

  return (
    <section className="max-w-3xl">
      <Link href={`/${idioma}/admin/horarios`} className={volver}>
        Volver a horarios
      </Link>
      <h1 className="mt-1 mb-5 text-3xl font-semibold">Editar horario</h1>
      <FormHorario horario={horario} idioma={idioma} />
    </section>
  );
}

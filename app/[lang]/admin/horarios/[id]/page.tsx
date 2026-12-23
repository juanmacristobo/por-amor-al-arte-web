import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { horarios } from "@/db/esquema";
import { asegurarAdmin } from "@/lib/admin";
import { getDB } from "@/lib/db";
import { idiomaActual } from "../../../diccionarios";
import { CabeceraPanel } from "../../CabeceraPanel";
import { contenido, tarjeta } from "../../estilos";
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
    <>
      <CabeceraPanel titulo="Editar horario" seccion="horarios" volver={{ href: `/${idioma}/admin/horarios`, texto: "Volver a horarios" }} />
      <div className={contenido}>
        <div className={tarjeta}>
          <FormHorario horario={horario} idioma={idioma} />
        </div>
      </div>
    </>
  );
}

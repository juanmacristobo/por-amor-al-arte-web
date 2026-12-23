import { notFound } from "next/navigation";
import { asegurarAdmin } from "@/lib/admin";
import { clasesEnOrden, leerCurso } from "@/lib/cursos";
import { idiomaActual } from "../../../../../diccionarios";
import { BotonConfirmar } from "../../../../BotonConfirmar";
import { CabeceraPanel } from "../../../../CabeceraPanel";
import { Desplegable } from "../../../../Desplegable";
import { ayuda, contenido, tarjeta } from "../../../../estilos";
import { MedidorEspacio } from "../../../../MedidorEspacio";
import { SubirArchivo } from "../../../../patrones/SubirArchivo";
import { borrarClase, borrarMaterial } from "../../../acciones";
import { FormClase } from "../../../Formularios";

export default async function EditarClase({ params }: PageProps<"/[lang]/admin/cursos/[id]/clases/[clase]">) {
  await asegurarAdmin();
  const idioma = await idiomaActual();
  const p = await params;
  const id = Number(p.id);
  const claseId = Number(p.clase);
  const curso = Number.isInteger(id) ? await leerCurso(id) : null;
  const clase = curso && clasesEnOrden(curso).find((c) => c.id === claseId);
  if (!curso || !clase) notFound();

  const alCurso = `/${idioma}/admin/cursos/${id}`;

  return (
    <>
      <CabeceraPanel
        titulo={clase.titulo.es ?? ""}
        seccion="cursos"
        volver={{ href: alCurso, texto: `Volver a ${curso.textos.es?.titulo ?? "el curso"}` }}
      >
        <p className="mt-2">Módulo: {clase.modulo.titulo.es}</p>
      </CabeceraPanel>

      <div className={`${contenido} space-y-1.5`}>
        {clase.youtubeId && (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${clase.youtubeId}?rel=0`}
            title={`Video de ${clase.titulo.es}`}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="aspect-video w-full bg-lino"
          />
        )}

        <section aria-labelledby="t-datos" className={tarjeta}>
          <h2 id="t-datos" className="mb-3 text-xl font-bold">
            Datos de la clase
          </h2>
          <FormClase
            valores={{
              clase: clase.id,
              titulo: clase.titulo,
              descripcion: clase.descripcion,
              video: clase.youtubeId ? `https://youtu.be/${clase.youtubeId}` : "",
              minutos: clase.minutos ? String(clase.minutos) : "",
            }}
          />
        </section>

        <Desplegable titulo="Material de la clase" resumen={clase.materialClaveR2 ? "PDF cargado" : "Opcional"}>
          <p className={`mb-3 ${ayuda}`}>
            Un PDF para descargar desde la clase, por ejemplo un esquema. Lleva como marca de agua el email de quien lo baja.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <SubirArchivo
              productoId={id}
              tipo="material"
              claseId={clase.id}
              texto={clase.materialClaveR2 ? "Reemplazar PDF" : "Subir PDF"}
            />
            {clase.materialClaveR2 && (
              <form action={borrarMaterial}>
                <input type="hidden" name="clase" value={clase.id} />
                <BotonConfirmar pregunta="¿Borrar el material de esta clase?">Borrar el PDF</BotonConfirmar>
              </form>
            )}
          </div>
          <div className="pt-4">
            <MedidorEspacio />
          </div>
        </Desplegable>

        <section className="pt-6">
          <form action={borrarClase} className="-ml-3">
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="clase" value={clase.id} />
            <input type="hidden" name="idioma" value={idioma} />
            <input type="hidden" name="volver" value="1" />
            <BotonConfirmar pregunta={`¿Borrar la clase «${clase.titulo.es}»? No se puede deshacer.`}>Borrar la clase</BotonConfirmar>
          </form>
        </section>
      </div>
    </>
  );
}

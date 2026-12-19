import Link from "next/link";
import { notFound } from "next/navigation";
import { asegurarAdmin } from "@/lib/admin";
import { clasesEnOrden, leerCurso } from "@/lib/cursos";
import { idiomaActual } from "../../../../../diccionarios";
import { BotonConfirmar } from "../../../../BotonConfirmar";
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

  const volver = `/${idioma}/admin/cursos/${id}`;

  return (
    <div className="space-y-10">
      <div>
        <Link href={volver} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
          Volver a {curso.textos.es?.titulo ?? "el curso"}
        </Link>
        <p className="mt-2 text-chocolate-suave">{clase.modulo.titulo.es}</p>
        <h1 className="text-3xl font-semibold">{clase.titulo.es}</h1>
      </div>

      {clase.youtubeId && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${clase.youtubeId}?rel=0`}
          title={`Video de ${clase.titulo.es}`}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="aspect-video w-full max-w-2xl rounded-md bg-crema"
        />
      )}

      <section aria-labelledby="t-datos" className="space-y-4">
        <h2 id="t-datos" className="text-2xl font-semibold">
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

      <section aria-labelledby="t-material" className="space-y-4">
        <h2 id="t-material" className="text-2xl font-semibold">
          Material de la clase (opcional)
        </h2>
        <p className="max-w-prose">
          Un PDF para descargar desde la clase: el patrón que se teje, un esquema o una guía. Lleva la marca de agua con
          el email de quien lo baja.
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
        {clase.materialClaveR2 && <p className="text-chocolate-suave">Esta clase ya tiene un PDF cargado.</p>}
        <MedidorEspacio />
      </section>

      <section className="border-t-2 border-crema pt-8">
        <form action={borrarClase}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="clase" value={clase.id} />
          <input type="hidden" name="idioma" value={idioma} />
          <input type="hidden" name="volver" value="1" />
          <BotonConfirmar pregunta={`¿Borrar la clase «${clase.titulo.es}»? No se puede deshacer.`}>Borrar la clase</BotonConfirmar>
        </form>
      </section>
    </div>
  );
}

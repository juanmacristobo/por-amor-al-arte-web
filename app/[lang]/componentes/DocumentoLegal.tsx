import type { Ajustes } from "@/lib/ajustes";
import type { Documento } from "@/lib/legales";
import { enlaceWhatsApp } from "@/lib/config";
import type { Diccionario } from "../diccionarios";

type Props = { doc: Documento; fecha: string; tituloDatos: string; ajustes: Ajustes; t: Diccionario["legales"]; children?: React.ReactNode };

/** Términos y privacidad: el texto y los datos de quien vende, que se cargan en Ajustes. */
export function DocumentoLegal({ doc, fecha, tituloDatos, ajustes, t, children }: Props) {
  const link = "underline decoration-rosa decoration-2 underline-offset-4 break-all";
  const datos = [
    { etiqueta: t.nombre, valor: ajustes.legalNombre || "María Silvina (Por Amor al Arte)" },
    { etiqueta: t.cuit, valor: ajustes.legalCuit },
    { etiqueta: t.domicilio, valor: ajustes.legalDomicilio || t.ciudad },
    {
      etiqueta: "Email",
      valor: ajustes.legalEmail && (
        <a href={`mailto:${ajustes.legalEmail}`} className={link}>
          {ajustes.legalEmail}
        </a>
      ),
    },
    {
      etiqueta: "WhatsApp",
      valor: (
        <a href={enlaceWhatsApp(ajustes.whatsapp, "")} target="_blank" rel="noopener noreferrer" className={link}>
          +{ajustes.whatsapp}
        </a>
      ),
    },
    { etiqueta: t.horario, valor: ajustes.legalHorario },
  ].filter((d) => d.valor);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-4xl font-medium">{doc.titulo}</h1>
      <p className="mt-3 text-xl">{doc.bajada}</p>
      <p className="mt-3 text-chocolate-suave">{fecha}</p>

      <section className="mt-8 rounded-lg bg-rubor px-5 py-5">
        <h2 className="text-2xl font-medium">{tituloDatos}</h2>
        <dl className="mt-3 space-y-2">
          {datos.map((d) => (
            <div key={d.etiqueta} className="sm:grid sm:grid-cols-[9rem_1fr] sm:gap-4">
              <dt className="text-chocolate-suave">{d.etiqueta}</dt>
              <dd>{d.valor}</dd>
            </div>
          ))}
        </dl>
      </section>

      {doc.secciones.map((s) => (
        <section key={s.titulo} id={s.id} className="mt-9 scroll-mt-28">
          <h2 className="text-2xl font-medium">{s.titulo}</h2>
          {s.parrafos.map((p) => (
            <p key={p} className="mt-3">
              {p}
            </p>
          ))}
          {s.lista && (
            <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-rosa">
              {s.lista.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      {children}
    </main>
  );
}

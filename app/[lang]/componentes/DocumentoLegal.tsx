import type { Ajustes } from "@/lib/ajustes";
import type { Documento } from "@/lib/legales";
import { enlaceWhatsApp } from "@/lib/config";
import type { Diccionario } from "../diccionarios";
import { CabeceraPagina, enlace } from "./PaginaInterna";

type Props = { doc: Documento; fecha: string; tituloDatos: string; ajustes: Ajustes; t: Diccionario["legales"]; children?: React.ReactNode };

/** Términos y privacidad: el texto y los datos de quien vende, que se cargan en Ajustes. */
export function DocumentoLegal({ doc, fecha, tituloDatos, ajustes, t, children }: Props) {
  const link = `py-2.5 break-all ${enlace}`;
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
    <main className="space-y-1.5 bg-white pb-1.5">
      <CabeceraPagina titulo={doc.titulo}>
        <p className="mt-3 text-musgo-suave">{fecha}</p>
      </CabeceraPagina>
      <div className="bg-hilo px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-2xl">
          <section className="bg-rubor px-5 py-5">
            <h2 className="text-2xl font-medium">{tituloDatos}</h2>
            <dl className="mt-3 space-y-2">
              {datos.map((d) => (
                <div key={d.etiqueta} className="sm:grid sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <dt className="text-musgo-suave">{d.etiqueta}</dt>
                  <dd>{d.valor}</dd>
                </div>
              ))}
            </dl>
          </section>

          {doc.secciones.map((s) => (
            <section
              key={s.titulo}
              id={s.id}
              className={`mt-9 scroll-mt-28 ${s.destacada ? "border-2 border-musgo px-5 py-5 font-medium" : ""}`}
            >
              <h2 className="text-2xl font-medium">{s.titulo}</h2>
              {s.parrafos.map((p) => (
                <p key={p} className="mt-3">
                  {p}
                </p>
              ))}
            </section>
          ))}
          {children}
        </div>
      </div>
    </main>
  );
}

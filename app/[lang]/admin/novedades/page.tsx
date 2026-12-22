import { asegurarAdmin } from "@/lib/admin";
import { formatearFecha } from "@/lib/compras";
import { novedadesEnviadas, sincronizarBajas, suscriptasPorIdioma } from "@/lib/novedades";
import { emailsActivos } from "@/lib/resend";
import { FormNovedad } from "./FormNovedad";

export default async function PaginaNovedades() {
  await asegurarAdmin();
  const activos = emailsActivos();
  await sincronizarBajas();
  const [cuantas, enviadas] = await Promise.all([suscriptasPorIdioma(), novedadesEnviadas()]);
  const total = cuantas.es + cuantas.en + cuantas.it;

  return (
    <section className="space-y-10">
      <div>
        <h1 className="text-3xl font-semibold">Novedades</h1>
        <p className="mt-3 max-w-prose">
          Escribile un email a quienes se suscribieron en el sitio, por ejemplo cuando subas un patrón nuevo.
        </p>
        {activos ? (
          <>
            <p className="mt-4 rounded-lg bg-rubor px-5 py-4">
              {total === 0 ? (
                "Todavía no hay nadie en la lista."
              ) : (
                <>
                  <span className="font-semibold">{total === 1 ? "1 persona suscripta" : `${total} personas suscriptas`}</span>
                  {cuantas.en + cuantas.it > 0 && ` (${cuantas.es} en español, ${cuantas.en} en inglés, ${cuantas.it} en italiano)`}.
                </>
              )}
            </p>
            <FormNovedad total={total} />
          </>
        ) : (
          <p className="mt-4 rounded-lg bg-crema px-5 py-4">Los emails todavía no están activados.</p>
        )}
      </div>

      {enviadas.length > 0 && (
        <div>
          <h2 className="text-2xl font-semibold">Enviadas</h2>
          <ul className="mt-4 divide-y divide-crema border-y border-crema">
            {enviadas.map((n) => (
              <li key={n.id} className="py-2">
                <details>
                  <summary className="min-h-11 cursor-pointer py-2">
                    <span className="font-medium">{n.asunto}</span>
                    <span className="block text-chocolate-suave">
                      {formatearFecha(n.creadoEn)}, a {n.destinatarias === 1 ? "1 persona" : `${n.destinatarias} personas`}
                    </span>
                  </summary>
                  <p className="max-w-prose pb-3 whitespace-pre-line">{n.mensaje}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

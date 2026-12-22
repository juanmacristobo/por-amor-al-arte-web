// Cliente mínimo de Resend (el servicio que manda los emails), con `fetch`
// en vez de su librería para no agrandar el Worker.
// La clave está en RESEND_API_KEY: .env.local en tu compu, secreto en Cloudflare.
// Sin "server-only" porque también lo usa la tarea programada (worker.ts), fuera de Next.

/** Sin clave, los emails quedan apagados y el resto del sitio funciona igual. */
export const emailsActivos = () => Boolean(process.env.RESEND_API_KEY);

export type Respuesta = {
  ok: boolean;
  /** Código HTTP. 0 = Resend no contestó, así que no sabemos si el pedido llegó. */
  estado: number;
  datos: Record<string, unknown>;
};

export async function resend(
  metodo: "GET" | "POST" | "PATCH" | "DELETE",
  ruta: string,
  cuerpo?: unknown,
  extra: Record<string, string> = {},
): Promise<Respuesta> {
  const clave = process.env.RESEND_API_KEY;
  if (!clave) return { ok: false, estado: 401, datos: { message: "Falta RESEND_API_KEY" } };

  try {
    const r = await fetch(`https://api.resend.com${ruta}`, {
      method: metodo,
      headers: {
        Authorization: `Bearer ${clave}`,
        "Content-Type": "application/json",
        "User-Agent": "por-amor-al-arte/1.0", // Resend rechaza los pedidos que no lo mandan.
        ...extra,
      },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const datos = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    // Se registra la ruta sin el email de la persona.
    if (!r.ok) console.error("Resend", metodo, ruta.replace(/[^/]*(@|%40)[^/]*/g, "…"), r.status, datos.name);
    return { ok: r.ok, estado: r.status, datos };
  } catch (e) {
    console.error("Resend no respondió", metodo, e instanceof Error ? e.name : "");
    return { ok: false, estado: 0, datos: {} };
  }
}

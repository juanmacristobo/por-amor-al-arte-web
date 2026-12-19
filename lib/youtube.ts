// Saca el ID de un video de YouTube de cualquiera de sus formatos de link:
// youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, /embed/ID, /live/ID, o el ID solo.
export function idYouTube(texto: string): string | null {
  const limpio = texto.trim();
  if (/^[\w-]{11}$/.test(limpio)) return limpio;
  try {
    const url = new URL(limpio);
    const host = url.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return valido(url.pathname.slice(1));
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const v = url.searchParams.get("v");
      if (v) return valido(v);
      const partes = url.pathname.split("/").filter(Boolean);
      if (["shorts", "embed", "live"].includes(partes[0])) return valido(partes[1] ?? "");
    }
  } catch {
    return null;
  }
  return null;
}

function valido(id: string): string | null {
  return /^[\w-]{11}$/.test(id) ? id : null;
}

"use client";

import { useSyncExternalStore } from "react";
import { esIdioma, IDIOMA_BASE } from "@/lib/idiomas";
import { TEXTOS_ERROR } from "@/lib/textos-error";

// Última red: aparece si falla el layout raíz. Reemplaza al documento entero, así que no tiene
// Tailwind, la fuente del sitio ni Clerk. Los colores son los de app/globals.css, escritos a mano.
const boton = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: 48,
  boxSizing: "border-box",
  padding: "0 24px",
  borderRadius: 24,
  border: "2px solid #561919",
  font: "inherit",
  textDecoration: "none",
  cursor: "pointer",
} as const;

const sinCambios = () => () => {};
const idiomaDeLaUrl = () => {
  const primero = window.location.pathname.split("/")[1];
  return esIdioma(primero) ? primero : IDIOMA_BASE;
};

export default function ErrorGlobal() {
  const idioma = useSyncExternalStore(sinCambios, idiomaDeLaUrl, () => IDIOMA_BASE);
  const t = TEXTOS_ERROR[idioma];

  return (
    <html lang={idioma}>
      <body
        style={{
          margin: 0,
          background: "#fffdf9",
          color: "#561919",
          font: '18px/1.6 Georgia, "Times New Roman", serif',
        }}
      >
        <title>{`${t.titulo} | Por Amor al Arte`}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <main style={{ maxWidth: 640, margin: "0 auto", padding: "64px 16px" }}>
          <p style={{ margin: 0, fontStyle: "italic" }}>Por Amor al Arte</p>
          <h1 style={{ margin: "16px 0 0", fontSize: 34, lineHeight: 1.2, fontWeight: 500 }}>{t.titulo}</h1>
          <p style={{ margin: "16px 0 32px" }}>{t.texto}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {/* Recarga completa en vez de `retry`: si falló el marco de todo el sitio, conviene empezar de cero. */}
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{ ...boton, background: "#561919", color: "#fffdf9" }}
            >
              {t.reintentar}
            </button>
            <a href={`/${idioma}`} style={{ ...boton, color: "inherit" }}>
              {t.inicio}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}

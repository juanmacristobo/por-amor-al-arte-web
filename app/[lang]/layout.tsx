import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, Sacramento } from "next/font/google";
import { IDIOMAS } from "@/lib/idiomas";
import { ClerkEnElPanel } from "./componentes/Sesion";
import { getDiccionario, idiomaActual } from "./diccionarios";
import "../globals.css";

// Layout raíz: solo <html>, <body> y, en el panel, Clerk. El sitio público y el panel
// tienen cada uno su propio layout: app/[lang]/(sitio) y app/[lang]/admin.

// Alegreya Sans para leer y Sacramento (la manuscrita que eligió Juanma) para los títulos: clase
// `letra` en globals.css. Queda abierto cambiarlas más adelante.
const alegreya = Alegreya_Sans({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--fuente-alegreya",
  display: "swap",
});

const letra = Sacramento({
  weight: "400",
  subsets: ["latin"],
  variable: "--fuente-letra",
  display: "swap",
});

// Para marcar cambios sobre la página y pasárselos al agente. Solo con `npm run dev`: no se publica.
const Agentation = process.env.NODE_ENV === "development" ? (await import("agentation")).Agentation : null;

export async function generateStaticParams() {
  return IDIOMAS.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const dic = await getDiccionario();
  return { title: dic.sitio.titulo, description: dic.sitio.descripcion };
}

export const viewport: Viewport = {
  viewportFit: "cover",
  // La barra de Safari en el iPhone toma el color del encabezado (`crudo` en globals.css).
  themeColor: "#e6dac8",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const idioma = await idiomaActual();

  return (
    <html lang={idioma} className={`${alegreya.variable} ${letra.variable}`}>
      <body className="min-h-dvh antialiased">
        <ClerkEnElPanel>{children}</ClerkEnElPanel>
        {Agentation && <Agentation />}
      </body>
    </html>
  );
}

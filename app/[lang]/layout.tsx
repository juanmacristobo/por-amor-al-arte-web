import type { Metadata, Viewport } from "next";
import { Alegreya } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { IDIOMAS } from "@/lib/idiomas";
import { getDiccionario, idiomaActual } from "./diccionarios";
import "../globals.css";

// Layout raíz: solo <html>, <body> y Clerk. El sitio público y el panel
// tienen cada uno su propio layout: app/[lang]/(sitio) y app/[lang]/admin.

// Alegreya: serif de origen caligráfico, con tono hecho a mano (ver PLAN.md).
// Queda abierto cambiarla más adelante.
const alegreya = Alegreya({
  subsets: ["latin"],
  variable: "--fuente-alegreya",
  display: "swap",
});

export async function generateStaticParams() {
  return IDIOMAS.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const dic = await getDiccionario();
  return { title: dic.sitio.titulo, description: dic.sitio.descripcion };
}

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#fffdf9",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const idioma = await idiomaActual();

  return (
    <html lang={idioma} className={alegreya.variable}>
      <body className="min-h-dvh antialiased">
        <ClerkProvider>{children}</ClerkProvider>
      </body>
    </html>
  );
}

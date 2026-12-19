import type { Metadata, Viewport } from "next";
import { Alegreya } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { IDIOMAS } from "@/lib/idiomas";
import { getDiccionario, idiomaActual } from "./diccionarios";
import { Encabezado } from "./componentes/Encabezado";
import { Pie } from "./componentes/Pie";
import { BotonWhatsApp } from "./componentes/BotonWhatsApp";
import "../globals.css";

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
  const dic = await getDiccionario();

  return (
    <html lang={idioma} className={alegreya.variable}>
      <body className="min-h-dvh antialiased">
        <ClerkProvider>
          <Encabezado idioma={idioma} dic={dic} />
          <div id="contenido">{children}</div>
          <Pie idioma={idioma} dic={dic} />
          <BotonWhatsApp etiqueta={dic.whatsapp.etiqueta} mensaje={dic.whatsapp.mensaje} />
        </ClerkProvider>
      </body>
    </html>
  );
}

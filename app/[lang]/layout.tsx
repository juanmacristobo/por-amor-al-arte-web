import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { IDIOMAS } from "@/lib/idiomas";
import { getDiccionario, idiomaActual } from "./diccionarios";
import "../globals.css";

export async function generateStaticParams() {
  return IDIOMAS.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const dic = await getDiccionario();
  return { title: dic.sitio.titulo, description: dic.sitio.descripcion };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <html lang={await idiomaActual()}>
      <body>
        <ClerkProvider>{children}</ClerkProvider>
      </body>
    </html>
  );
}

// Contenido de ejemplo para la home de la Etapa 1. Las fotos son de @poramoralartebb;
// los nombres, precios y horarios son provisorios. Desde la Etapa 2 este contenido
// sale de la base de datos y lo carga María Silvina desde el panel.
import { INSTAGRAM_URL } from "./config";
import type { Idioma } from "./idiomas";

type Texto = Record<Idioma, string>;

export type PosteoDemo = { url: string; foto: string; alt: Texto };

// Se muestran solo mientras la cuenta de Instagram no esté conectada desde el panel.
export const POSTEOS_DEMO: PosteoDemo[] = [
  {
    url: "https://www.instagram.com/poramoralartebb/reel/DhECoe6SO1l/",
    foto: "/fotos/chal-calado.jpg",
    alt: { es: "Chal calado color cobre", en: "Copper lace shawl", pt: "Xale rendado cor de cobre" },
  },
  {
    url: "https://www.instagram.com/poramoralartebb/reel/DhBypjqS2bW/",
    foto: "/fotos/mitones-rosa.jpg",
    alt: { es: "Mitones rosa", en: "Pink fingerless mitts", pt: "Luvas sem dedos cor-de-rosa" },
  },
  {
    url: "https://www.instagram.com/poramoralartebb/reel/Dg-UktLxxIL/",
    foto: "/fotos/ovillo-y-mate.jpg",
    alt: { es: "Tejido blanco con mate", en: "White crochet with mate", pt: "Crochê branco com chimarrão" },
  },
  {
    url: "https://www.instagram.com/poramoralartebb/p/DgtkdWZRL0M/",
    foto: "/fotos/pesebre-amigurumi.jpg",
    alt: { es: "Pesebre amigurumi", en: "Amigurumi nativity", pt: "Presépio de amigurumi" },
  },
  {
    url: INSTAGRAM_URL,
    foto: "/fotos/bolso-negro.jpg",
    alt: { es: "Bolso negro con manijas de cuero", en: "Black bag with leather handles", pt: "Bolsa preta com alças de couro" },
  },
  {
    url: INSTAGRAM_URL,
    foto: "/fotos/granny-squares.jpg",
    alt: { es: "Cuadraditos de colores al crochet", en: "Colorful granny squares", pt: "Quadradinhos coloridos de crochê" },
  },
  {
    url: INSTAGRAM_URL,
    foto: "/fotos/cesto-trapillo.webp",
    alt: { es: "Cesto de trapillo de colores", en: "Colorful T-shirt yarn basket", pt: "Cesto colorido de fio de malha" },
  },
  {
    url: INSTAGRAM_URL,
    foto: "/fotos/ovillo-y-aguja.jpg",
    alt: { es: "Ovillo de algodón con aguja de crochet", en: "Cotton yarn ball with a crochet hook", pt: "Novelo de algodão com agulha de crochê" },
  },
];

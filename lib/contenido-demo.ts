// Contenido de ejemplo para la home de la Etapa 1. Las fotos son de @poramoralartebb;
// los nombres, precios y horarios son provisorios. Desde la Etapa 2 este contenido
// sale de la base de datos y lo carga María Silvina desde el panel.
import type { Idioma } from "./idiomas";

type Texto = Record<Idioma, string>;

export type Dificultad = "inicial" | "intermedio" | "avanzado";

export type PatronDemo = {
  slug: string;
  nombre: Texto;
  foto: string;
  ancho: number;
  alto: number;
  alt: Texto;
  dificultad: Dificultad;
  gratis: boolean;
  precioArs?: number;
  precioUsd?: number;
};

export const PATRONES_DEMO: PatronDemo[] = [
  {
    slug: "vinchas-de-chenille",
    nombre: { es: "Vinchas de chenille", en: "Chenille headbands", it: "Fasce in ciniglia" },
    foto: "/fotos/vinchas-chenille.webp",
    ancho: 834,
    alto: 1280,
    alt: {
      es: "Tres vinchas de chenille tejidas, en rosa, gris y verde agua",
      en: "Three knitted chenille headbands in pink, grey and sea green",
      it: "Tre fasce in ciniglia lavorate a maglia, rosa, grigia e verde acqua",
    },
    dificultad: "inicial",
    gratis: false,
    precioArs: 6500,
    precioUsd: 7,
  },
  {
    slug: "cesto-de-trapillo",
    nombre: { es: "Cesto de trapillo", en: "T-shirt yarn basket", it: "Cestino in fettuccia" },
    foto: "/fotos/cesto-trapillo.webp",
    ancho: 816,
    alto: 1280,
    alt: {
      es: "Cesto tejido al crochet con trapillo en franjas amarilla, turquesa, rosa y roja",
      en: "Crochet basket in t-shirt yarn with yellow, turquoise, pink and red stripes",
      it: "Cestino all'uncinetto in fettuccia a righe gialle, turchesi, rosa e rosse",
    },
    dificultad: "inicial",
    gratis: true,
  },
  {
    slug: "bolso-de-totora",
    nombre: { es: "Bolso de totora", en: "Raffia tote bag", it: "Borsa in rafia" },
    foto: "/fotos/bolso-negro.jpg",
    ancho: 568,
    alto: 640,
    alt: {
      es: "Bolso negro tejido al crochet con manijas de cuero",
      en: "Black crochet bag with leather handles",
      it: "Borsa nera all'uncinetto con manici in pelle",
    },
    dificultad: "intermedio",
    gratis: false,
    precioArs: 9500,
    precioUsd: 10,
  },
  {
    slug: "pesebre-amigurumi",
    nombre: { es: "Pesebre amigurumi", en: "Amigurumi nativity", it: "Presepe amigurumi" },
    foto: "/fotos/pesebre-amigurumi.jpg",
    ancho: 720,
    alto: 1111,
    alt: {
      es: "Pesebre de amigurumi: María, José y el niño sobre paja",
      en: "Amigurumi nativity: Mary, Joseph and the baby on straw",
      it: "Presepe amigurumi: Maria, Giuseppe e il bambino sulla paglia",
    },
    dificultad: "intermedio",
    gratis: false,
    precioArs: 8000,
    precioUsd: 9,
  },
];

export type CursoDemo = {
  slug: string;
  nombre: Texto;
  resumen: Texto;
  foto: string;
  ancho: number;
  alto: number;
  alt: Texto;
  clases: number;
  minutos: number;
  precioArs: number;
  precioUsd: number;
};

export const CURSOS_DEMO: CursoDemo[] = [
  {
    slug: "crochet-desde-cero",
    nombre: { es: "Crochet desde cero", en: "Crochet from scratch", it: "Uncinetto da zero" },
    resumen: {
      es: "Cómo agarrar la aguja, los puntos básicos y tu primer proyecto terminado.",
      en: "How to hold the hook, the basic stitches and your first finished project.",
      it: "Come tenere l'uncinetto, i punti base e il tuo primo progetto finito.",
    },
    foto: "/fotos/ovillo-y-aguja.jpg",
    ancho: 360,
    alto: 640,
    alt: {
      es: "Ovillo de hilo crudo con una aguja de crochet",
      en: "Ball of natural yarn with a crochet hook",
      it: "Gomitolo di filato naturale con un uncinetto",
    },
    clases: 8,
    minutos: 200,
    precioArs: 24000,
    precioUsd: 25,
  },
  {
    slug: "bordes-y-terminaciones",
    nombre: {
      es: "Bordes y terminaciones",
      en: "Edges and finishing",
      it: "Bordi e rifiniture",
    },
    resumen: {
      es: "Bordes fáciles, borde invisible y costura invisible para que tus tejidos queden prolijos.",
      en: "Easy edges, invisible edging and invisible seams for neat, polished pieces.",
      it: "Bordi facili, bordo invisibile e cucitura invisibile per lavori ben rifiniti.",
    },
    foto: "/fotos/ovillo-y-mate.jpg",
    ancho: 360,
    alto: 640,
    alt: {
      es: "Tejido calado blanco junto a un mate y un termo",
      en: "White lace crochet next to a mate gourd and a thermos",
      it: "Lavoro traforato bianco accanto a un mate e un thermos",
    },
    clases: 5,
    minutos: 105,
    precioArs: 15000,
    precioUsd: 16,
  },
];

export type Lugar = "oveja_reina" | "zona_terrada";
export type Dia = "lunes" | "martes" | "miercoles" | "jueves" | "viernes" | "sabado";

export type HorarioDemo = { dia: Dia; hora: string; lugar: Lugar; hayCupo: boolean };

// Horarios tomados de una historia de Instagram (mayo). Son de ejemplo hasta la Etapa 3.
export const HORARIOS_DEMO: HorarioDemo[] = [
  { dia: "lunes", hora: "9:30", lugar: "zona_terrada", hayCupo: true },
  { dia: "martes", hora: "14:00", lugar: "oveja_reina", hayCupo: false },
  { dia: "jueves", hora: "11:30", lugar: "oveja_reina", hayCupo: true },
  { dia: "jueves", hora: "18:30", lugar: "zona_terrada", hayCupo: true },
];

export type PosteoDemo = { url: string; foto: string; alt: Texto };

// Hasta la Etapa 10 (API de Instagram) son fijos: los últimos posteos con tejidos.
export const POSTEOS_DEMO: PosteoDemo[] = [
  {
    url: "https://www.instagram.com/poramoralartebb/reel/DhECoe6SO1l/",
    foto: "/fotos/chal-calado.jpg",
    alt: { es: "Chal calado color cobre", en: "Copper lace shawl", it: "Scialle traforato color rame" },
  },
  {
    url: "https://www.instagram.com/poramoralartebb/reel/DhBypjqS2bW/",
    foto: "/fotos/mitones-rosa.jpg",
    alt: { es: "Mitones rosa", en: "Pink fingerless mitts", it: "Manicotti rosa" },
  },
  {
    url: "https://www.instagram.com/poramoralartebb/reel/Dg-UktLxxIL/",
    foto: "/fotos/ovillo-y-mate.jpg",
    alt: { es: "Tejido blanco con mate", en: "White crochet with mate", it: "Lavoro bianco con mate" },
  },
  {
    url: "https://www.instagram.com/poramoralartebb/p/DgtkdWZRL0M/",
    foto: "/fotos/pesebre-amigurumi.jpg",
    alt: { es: "Pesebre amigurumi", en: "Amigurumi nativity", it: "Presepe amigurumi" },
  },
];

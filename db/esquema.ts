// Esquema de la base de datos (Cloudflare D1, que es SQLite) con Drizzle.
// Para cambiarlo: editar este archivo, correr `npm run db:generar` y después
// `npm run db:migrar:local` (y `db:migrar:remoto` para la base real).
//
// Reglas: los importes van en centavos como enteros (SQLite no tiene decimales)
// y las fechas como texto ISO en UTC.
import { sql } from "drizzle-orm";
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const ahora = sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`;
const creadoEn = () => text("creado_en").notNull().default(ahora);
const actualizadoEn = () => text("actualizado_en").notNull().default(ahora);

// ---------- Productos: patrones y cursos ----------

export const productos = sqliteTable(
  "productos",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    tipo: text("tipo", { enum: ["patron", "curso"] }).notNull(),
    slug: text("slug").notNull(),
    estado: text("estado", { enum: ["borrador", "publicado"] }).notNull().default("borrador"),
    gratis: integer("gratis", { mode: "boolean" }).notNull().default(false),
    precioArsCentavos: integer("precio_ars_centavos"),
    precioUsdCentavos: integer("precio_usd_centavos"),
    portada: text("portada"), // clave de la imagen en R2
    dificultad: text("dificultad", { enum: ["inicial", "intermedio", "avanzado"] }),
    categoria: text("categoria"),
    // Datos libres y editables (materiales, aguja, medidas...). Queda abierto a propósito.
    datos: text("datos", { mode: "json" }).$type<Record<string, unknown>>().notNull().default(sql`'{}'`),
    orden: integer("orden").notNull().default(0),
    creadoEn: creadoEn(),
    actualizadoEn: actualizadoEn(),
  },
  (t) => [uniqueIndex("productos_slug_unico").on(t.slug), index("productos_tipo_estado").on(t.tipo, t.estado)],
);

export const textosProducto = sqliteTable(
  "textos_producto",
  {
    productoId: integer("producto_id")
      .notNull()
      .references(() => productos.id, { onDelete: "cascade" }),
    idioma: text("idioma").notNull(),
    titulo: text("titulo").notNull(),
    descripcion: text("descripcion").notNull().default(""),
    revisado: integer("revisado", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.productoId, t.idioma] })],
);

// Un PDF por idioma; la clave apunta a R2 (nunca una URL pública).
export const pdfsPatron = sqliteTable(
  "pdfs_patron",
  {
    productoId: integer("producto_id")
      .notNull()
      .references(() => productos.id, { onDelete: "cascade" }),
    idioma: text("idioma").notNull(),
    claveR2: text("clave_r2").notNull(),
    nombreArchivo: text("nombre_archivo").notNull(),
    bytes: integer("bytes").notNull(),
  },
  (t) => [primaryKey({ columns: [t.productoId, t.idioma] })],
);

// Material extra en la página del patrón: video de YouTube, link o texto.
export const bloquesExtra = sqliteTable(
  "bloques_extra",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    productoId: integer("producto_id")
      .notNull()
      .references(() => productos.id, { onDelete: "cascade" }),
    orden: integer("orden").notNull().default(0),
    tipo: text("tipo", { enum: ["video", "link", "texto"] }).notNull(),
    // { es: "...", en: "...", pt: "..." } para títulos y textos; el video o link va en `valor`.
    titulo: text("titulo", { mode: "json" }).$type<Record<string, string>>().notNull().default(sql`'{}'`),
    contenido: text("contenido", { mode: "json" }).$type<Record<string, string>>().notNull().default(sql`'{}'`),
    valor: text("valor"),
  },
  (t) => [index("bloques_producto").on(t.productoId, t.orden)],
);

// ---------- Cursos: módulos y clases ----------

export const modulos = sqliteTable(
  "modulos",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    productoId: integer("producto_id")
      .notNull()
      .references(() => productos.id, { onDelete: "cascade" }),
    orden: integer("orden").notNull().default(0),
    titulo: text("titulo", { mode: "json" }).$type<Record<string, string>>().notNull().default(sql`'{}'`),
  },
  (t) => [index("modulos_producto").on(t.productoId, t.orden)],
);

export const clases = sqliteTable(
  "clases",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    moduloId: integer("modulo_id")
      .notNull()
      .references(() => modulos.id, { onDelete: "cascade" }),
    orden: integer("orden").notNull().default(0),
    titulo: text("titulo", { mode: "json" }).$type<Record<string, string>>().notNull().default(sql`'{}'`),
    descripcion: text("descripcion", { mode: "json" }).$type<Record<string, string>>().notNull().default(sql`'{}'`),
    youtubeId: text("youtube_id"),
    minutos: integer("minutos"),
    materialClaveR2: text("material_clave_r2"),
  },
  (t) => [index("clases_modulo").on(t.moduloId, t.orden)],
);

// ---------- Compras ----------

export const compras = sqliteTable(
  "compras",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    usuarioId: text("usuario_id").notNull(), // id de Clerk; vacío si compró sin cuenta
    // Solo en las compras sin cuenta: la clave secreta del link con el que la clienta la ve.
    clave: text("clave"),
    // Cuándo se le mandó ese link por email (null si falta mandarlo).
    enviadoEn: text("enviado_en"),
    email: text("email").notNull(), // para la marca de agua y para avisarle
    productoId: integer("producto_id")
      .notNull()
      .references(() => productos.id),
    metodo: text("metodo", { enum: ["paypal", "transferencia", "efectivo", "gratis"] }).notNull(),
    estado: text("estado", { enum: ["pendiente", "aprobada", "rechazada", "reembolsada"] })
      .notNull()
      .default("pendiente"),
    montoCentavos: integer("monto_centavos").notNull(),
    moneda: text("moneda", { enum: ["ARS", "USD"] }).notNull(),
    notaClienta: text("nota_clienta"),
    // Cuándo la clienta tocó "Ya pagué" (null si todavía no avisó).
    avisoPagoEn: text("aviso_pago_en"),
    // La primera vez que abrió y que descargó lo que compró: prueba de entrega ante un reclamo.
    vistoEn: text("visto_en"),
    descargadoEn: text("descargado_en"),
    // Idioma en el que compró, para escribirle en ese idioma.
    idioma: text("idioma", { enum: ["es", "en", "pt"] }).notNull().default("es"),
    // Versión de los términos que aceptó al comprar (null en las compras anteriores a los términos).
    terminosVersion: text("terminos_version"),
    aprobadaPor: text("aprobada_por"),
    aprobadaEn: text("aprobada_en"),
    creadoEn: creadoEn(),
  },
  (t) => [
    index("compras_usuario").on(t.usuarioId),
    uniqueIndex("compras_clave").on(t.clave),
    index("compras_estado").on(t.estado),
  ],
);

// ---------- Botón de arrepentimiento ----------
// Pedidos hechos sin cuenta: el email y el número son lo que escribió la persona, sin verificar.

export const arrepentimientos = sqliteTable(
  "arrepentimientos",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    codigo: text("codigo").notNull(),
    email: text("email").notNull(),
    producto: text("producto").notNull().default(""), // el nombre que escribió, sin verificar
    telefono: text("telefono"), // opcional, por si hace falta llamarla
    numeroCompra: integer("numero_compra"), // solo si llegó desde el detalle de su compra
    idioma: text("idioma", { enum: ["es", "en", "pt"] }).notNull().default("es"),
    resueltoPor: text("resuelto_por"),
    resueltoEn: text("resuelto_en"),
    creadoEn: creadoEn(),
  },
  (t) => [uniqueIndex("arrepentimientos_codigo_unico").on(t.codigo), index("arrepentimientos_email").on(t.email)],
);

// ---------- Clases presenciales ----------

export const horarios = sqliteTable("horarios", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  lugar: text("lugar", { enum: ["oveja_reina", "zona_terrada"] }).notNull(),
  dia: text("dia", { enum: ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado"] }).notNull(),
  hora: text("hora").notNull(), // "14:00"
  horaFin: text("hora_fin"), // "18:00". Obligatoria en el panel; vacía solo en los horarios cargados antes de que existiera.
  hayCupo: integer("hay_cupo", { mode: "boolean" }).notNull().default(true),
  nota: text("nota"),
  activo: integer("activo", { mode: "boolean" }).notNull().default(true),
});

// ---------- Newsletter (sin uso) ----------
// El newsletter se sacó del sitio y del panel el 2026-12-22. Estas dos tablas quedaron
// sin uso, con sus datos, por si vuelve. No borrarlas ni generar una migración que las borre.

export const suscriptores = sqliteTable(
  "suscriptores",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    email: text("email").notNull(),
    idioma: text("idioma").notNull(),
    confirmado: integer("confirmado", { mode: "boolean" }).notNull().default(false),
    // Va en el link de confirmación. Solo lo conoce quien recibe el email.
    // (La baja la maneja Resend; la columna conserva su nombre original.)
    token: text("token_baja").notNull(),
    // Último email de confirmación enviado, para no mandar uno atrás de otro.
    confirmacionEnviadaEn: text("confirmacion_enviada_en"),
    creadoEn: creadoEn(),
  },
  (t) => [uniqueIndex("suscriptores_email_unico").on(t.email)],
);

// Novedades (newsletter) ya enviadas desde el panel.
export const novedades = sqliteTable(
  "novedades",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    // Única por envío: si el formulario llega dos veces, se manda una sola.
    clave: text("clave").notNull(),
    asunto: text("asunto").notNull(), // en español
    mensaje: text("mensaje").notNull(),
    destinatarias: integer("destinatarias").notNull(),
    enviadaPor: text("enviada_por").notNull(),
    creadoEn: creadoEn(),
  },
  (t) => [uniqueIndex("novedades_clave_unica").on(t.clave)],
);

// ---------- Ajustes (clave y valor) ----------
// WhatsApp, datos para transferencias, token de Instagram, etc.

export const ajustes = sqliteTable("ajustes", {
  clave: text("clave").primaryKey(),
  valor: text("valor").notNull(),
  actualizadoEn: actualizadoEn(),
});

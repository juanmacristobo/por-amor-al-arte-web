# Por Amor al Arte: plan del sitio

Sitio de la mamá de Juanma (@poramoralartebb) para vender **patrones de crochet en PDF** y **cursos grabados**, y mostrar sus **clases presenciales**. Lo carga y administra ella sola, desde el iPhone o el iPad.

Este archivo dice qué falta hacer y en qué orden. Las reglas de trabajo están en `AGENTS.md`.

---

## 1. Decisiones tomadas (entrevista del 2026-12-18)

| Tema | Decisión |
|---|---|
| Enfoque | Hecho a mano con Next.js: es también un proyecto personal de Juanma. |
| Repo | `juanmacristobo/por-amor-al-arte-web`. El código viejo (tienda física con stock y envíos) quedó obsoleto y se borró; queda solo en el historial de git. |
| Idiomas | Español (principal), inglés y portugués de Brasil (reemplazó al italiano el 2026-12-30). Agregar otro idioma tiene que ser fácil. |
| Traducción del contenido | Botón "Traducir" en el panel (DeepL) que completa inglés y portugués; alguien revisa antes de publicar. Si falta una traducción, se muestra en español. |
| Quién carga | La mamá, desde Safari en iPhone y iPad. El panel tiene que ser simple y cómodo con el dedo. |
| Dispositivos | Celular primero, pero todo (sitio público y panel) tiene que verse y funcionar bien en celular, tablet y PC. |
| Login | Clerk, sin contraseña: código o link por email, y Google. Para comprar un patrón es opcional (2026-12-31); para los cursos y los patrones gratis, obligatorio. |
| Pagos | **Sin Mercado Pago** (descartado el 2026-12-18). Todos los pagos son manuales: PayPal (dólares), transferencia o efectivo (pesos). Se muestran los datos de la cuenta y la compra queda pendiente hasta que la mamá confirme en su panel que le llegó la plata; recién ahí se habilita el contenido. |
| Compra | Directa: un producto por compra, sin carrito (se puede sumar después). |
| Patrones | Se ven en la página (visor de PDF) con botón para descargar. El PDF lleva marca de agua con el email de la compradora. Puede haber patrones gratis. |
| Material extra del patrón | Bloques opcionales en la página del patrón: video de YouTube, link o texto. La mamá elige si lo pone ahí o dentro del PDF. |
| Datos del patrón | Dificultad, materiales, aguja, medidas, categoría. Editables más adelante (no cerrar el modelo). |
| Videos | YouTube "no listado". Se acepta que alguien con el link lo pueda compartir. |
| Cursos | Solo grabados, organizados en módulos y clases. No hay clases en vivo. |
| Clases presenciales | La mamá carga horarios y marca si hay cupo. Lugar: "Oveja Reina - Corrientes 427" o "Zona Terrada 2500" (nunca la dirección exacta de la casa). Para anotarse: botón a WhatsApp, sin reserva en la web; las de Oveja Reina van al número de ese lugar. |
| Membresía | No, por ahora. |
| Hosting | Cloudflare Workers con el adaptador OpenNext. No Vercel: el plan gratis no permite uso comercial. |
| Dominio | **`poramoralartebb.com`** (igual al Instagram), para llegar también al público de afuera. Se compra en la Etapa 9. |
| Email | Casilla con el dominio para los emails automáticos. |
| Instagram | La cuenta es profesional. Últimos 8 posteos, en carrusel, con la API oficial; el token se renueva solo y, si falla, llega un aviso a Juanma. |
| Extras primera versión | Botón flotante de WhatsApp. Nada más. El newsletter se sacó el 2026-12-22 por pedido de Juanma, al menos por ahora (ver Etapa 9). |
| Commits | Solo de Juanma, sin `Co-authored-by`. |

## 2. Stack

| Pieza | Elección | Por qué |
|---|---|---|
| Framework | Next.js 16 (App Router) + TypeScript estricto | Lo que Juanma maneja. |
| Hosting | Cloudflare Workers + `@opennextjs/cloudflare` | Gratis para arrancar; USD 5 por mes si se pasa de los límites. |
| Base de datos | Cloudflare D1 (SQLite) + Drizzle ORM | Vive al lado del sitio, gratis, y Drizzle es liviano (el plan gratis limita el tamaño del Worker a 3 MiB comprimido). |
| Archivos (PDFs, fotos) | Cloudflare R2 | 10 GB gratis y sin costo por descarga. |
| Login y roles | Clerk | Ya lo usaste. El rol admin va en `publicMetadata.role`. |
| Idiomas | Rutas `/es`, `/en`, `/pt` con diccionarios JSON (el patrón oficial de Next, sin librería) | Una dependencia menos. |
| PDF | `pdfjs-dist` (visor) y `pdf-lib` (marca de agua) | En iPhone, Safari muestra mal los PDF dentro de la página; pdf.js los dibuja bien. |
| Pagos | Todos manuales: transferencia, efectivo o PayPal (envío a la cuenta de la mamá), confirmados desde el panel | Sin integraciones ni claves. |
| Emails | Resend (envío) + Cloudflare Email Routing (recibir en `silvi@poramoralartebb.com` y reenviar al Gmail) | Gratis en este volumen. |
| Traducción | DeepL API Free | 500.000 caracteres por mes gratis. |
| Tareas programadas | Cloudflare Cron Triggers | Refrescar los posteos de Instagram. |
| Estilos | Tailwind v4 con tokens propios | |

**Riesgo a validar primero (Etapa 0):** en Next 16, `middleware.ts` pasó a llamarse `proxy.ts` y corre en Node.js. La documentación de OpenNext para Cloudflare dice que todavía no soporta middleware de Node, y tanto Clerk como la redirección de idioma usan el proxy. Si no funciona, hay que buscar una salida (proteger cada ruta del lado del servidor sin proxy, o cambiar de hosting) antes de construir nada encima.

### Costos estimados

| Concepto | Costo |
|---|---|
| Cloudflare (Workers, D1, R2, Email Routing, Cron) | USD 0; USD 5 por mes si se superan los límites gratis |
| Clerk, Resend, DeepL, YouTube | USD 0 en este volumen |
| Dominio `.com` (Cloudflare Registrar, al costo) | Alrededor de USD 10–11 por año |
| PayPal | Comisión por venta, sin costo fijo |
| Transferencia / efectivo | Sin costo |

## 3. Dirección de diseño

Se trabaja con la skill `frontend-design`. **Rehecha el 2026-12-22** con las referencias que eligió Juanma: el fondo y los tamaños de lasvaretascrochet.com, el "Cómo comprar" de mariapazsalvi.com.ar, dos paletas de Pinterest y las placas de Instagram de María Silvina. De esos sitios se toma la estructura, nunca los textos ni las fotos.

**Tema:** una tejedora que enseña. **Público:** mujeres adultas que tejen o quieren aprender, que llegan sobre todo desde Instagram y con el celular. **Trabajo principal:** que encuentren un patrón o curso, confíen y lo compren sin trabarse.

### Colores (definidos en `app/globals.css`)

| Nombre | Hex | Uso |
|---|---|---|
| Hilo | `#FFFAF5` | Fondo general |
| Lino | `#F1E7DE` | Fondo de secciones y del pie |
| Rubor | `#F2D5CF` | Bloques rosados y avisos |
| Rosa | `#FFC6C1` | Manchas de los bloques rosados y "Gratis" |
| Arena | `#D9B9A0` | Bloque de "Soy Silvina" |
| Cuarzo | `#C98F84` | Bloque de preguntas, subrayados y puntos |
| Oliva | `#9A966B` | Bordes y dibujos |
| Oliva hondo | `#5F5E3A` | Botones y bloques con letra clara |
| Musgo | `#3F4125` | Texto y títulos |

Los verdes van en las letras; los rosados y arenas, en los fondos. Cuarzo y oliva nunca se usan para texto: no llegan al contraste mínimo.

### Tipografía

- **Sacramento** (manuscrita de trazo fino y continuo, elegida por Juanma el 2026-12-30; antes era Oooh Baby) para los títulos grandes del sitio público: clase `letra`. Nunca en formularios, precios, datos bancarios ni textos legales.
- **Alegreya Sans** para todo lo demás, también en el panel (a 18 px, con los números a la misma altura).
- En el panel, la manuscrita va solo en los títulos de cada pantalla y en los números del Inicio.

### Panel

Mismo rediseño que el sitio (2026-12-22, pedido de Juanma), sin cambiar funciones. En el encabezado queda solo «Ver el sitio»; las secciones son bloques de color abajo del título de cada pantalla. El Inicio muestra hasta 3 pagos por confirmar (primero los que ya avisaron que pagaron) y «Ver todos» lleva a Pagos. Cada sección tiene su color (`FONDO` en `app/[lang]/admin/estilos.ts`): Inicio rubor, Pagos arena, Horarios salvia, Patrones rosa, Cursos lino, Ajustes crudo. Los estados llevan una franja entera: amarillo por confirmar o borrador, verde confirmado o publicado, violeta reembolsado, rojo rechazado.

### Portada

Bloques de color lisos, de lado a lado, separados por una línea blanca finita. Fotos rectangulares hasta el borde, sin marco. En celular los bloques se apilan; desde tablet, texto y foto van uno al lado del otro.

1. Portada: "Por Amor al Arte" manuscrito sobre rubor, con las hebras de sus placas, y la foto de los grannys.
2. Soy Silvina (arena), con su foto a la izquierda.
3. Clases presenciales: horarios sobre oliva hondo y la foto a la derecha.
4. Beneficios de tejer (rosa liso).
5. Tres cuadrados en fila: clases personalizadas (salvia), un dibujo hasta que Juanma pase la foto, y clases virtuales (salvia). Las dos se coordinan por WhatsApp.
6. Instagram: últimos 8 posteos, en carrusel (uno al frente y dos a cada lado, cada vez más atrás). Usa la librería Embla (`embla-carousel-react`), aprobada por Juanma.
7. Patrones y Cursos: una sola sección que avisa que muy pronto habrá novedades; el menú lleva ahí. Reemplaza a las dos secciones con tarjetas, ocultas el 2026-12-31 (están en el commit `2f97861`). Los catálogos `/patrones` y `/cursos` siguen andando, pero la portada y el menú no los enlazan.
8. Cómo comprar, sobre las rayas del logo. 9. Preguntas frecuentes, hasta el borde derecho.
10. Pie con las redes, los links legales y la ciudad.

### Principios

1. **Lo llamativo va en la portada.** Las páginas de adentro son tranquilas y fáciles de leer.
2. **Fotos reales de sus tejidos siempre**, nunca de stock.
3. **Textos con su voz**, simples y en voseo. Los botones dicen qué pasa ("Comprar patrón", "Consultar por WhatsApp").
4. Movimiento: solo el que responde a un toque.
5. Se evita lo que delata un diseño genérico: etiquetas en mayúsculas sobre los títulos, flechas en los botones, puntos medios como separador, tarjetas con sombra gris.

## 4. Modelo de datos (borrador; se cierra en la Etapa 2)

- **Producto**: tipo (`patron` | `curso`), slug, estado (`borrador` | `publicado`), gratis, precio en pesos, precio en dólares, portada, dificultad, categoría, `datos` (JSON editable: materiales, aguja, medidas…), fechas.
- **TextoProducto**: producto, idioma, título, descripción, revisado (sí/no).
- **PdfPatron**: producto, idioma, clave en R2.
- **BloqueExtra**: producto, orden, tipo (`video` | `link` | `texto`), contenido por idioma.
- **Modulo** y **Clase** (cursos): orden, título por idioma, ID del video de YouTube, material adjunto.
- **Compra**: usuario de Clerk, producto, método (`paypal` | `transferencia` | `efectivo` | `gratis`), estado (`pendiente` | `aprobada` | `rechazada` | `reembolsada`), monto en centavos, moneda, nota de la clienta (por ejemplo, a nombre de quién transfirió), aprobada por y fecha de aprobación.
- **Horario**: lugar (`oveja_reina` | `zona_terrada`), día, hora, hay cupo, nota, activo.
- **Suscriptor**: email, idioma, confirmado, token para darse de baja. Sin uso desde el 2026-12-22, igual que la tabla `novedades`: el newsletter se sacó y las tablas quedaron.
- **Ajuste**: clave y valor (token de Instagram y su vencimiento, caché de posteos, alias y CBU para transferencias, número de WhatsApp).

Los importes se guardan en **centavos, como enteros** (SQLite no tiene tipo decimal) y siempre se calculan en el servidor.

## 5. Etapas

Una por vez. Cada una termina con lint, tsc y build en verde, una prueba en celular y en PC (y en tablet si toca el panel) y un commit.

### Etapa 0: base técnica y prueba de humo ✅ (2026-12-18)
Hecha y probada por Juanma en PC: idiomas, login con Clerk, lectura y escritura en D1 y panel con rol admin. Publicada en `https://poramoralarte.pages.dev` (dirección gratis, ver `puente/`) y en `https://por-amor-al-arte.por-amor-al-arte.workers.dev`. Se apagó `cacheComponents` porque OpenNext todavía no lo soporta en Cloudflare.
- `create-next-app` con Next 16 en esta carpeta, y deploy a Cloudflare con OpenNext en una URL `*.workers.dev`.
- Probar en el deploy real: rutas `/es`, `/en` y `/pt`; login con Clerk (código por email y Google); una lectura y una escritura en D1; una página protegida para la admin.
- **Criterio:** todo funciona en el iPhone. Si el proxy no anda en Cloudflare (ver el riesgo en la sección 2), frenar y decidir antes de seguir.

### Etapa 1: diseño y home con contenido provisorio
- Tokens (colores, tipografía, puntada) y layout público: encabezado, selector de idioma, pie y WhatsApp flotante.
- Home completa con placeholders: hero, patrones, cursos, clases, "Acerca de mí", Instagram y newsletter (el formulario todavía no envía nada).
- Capturas en iPhone para revisar el diseño.
- Hecho (2026-12-18), falta que Juanma lo revise en celular y PC. Fotos: las de `public/fotos/` salen de @poramoralartebb (en 640 px, lo máximo que da Instagram sin login) y de las que pasó Juanma. Hay que reemplazarlas por originales en alta calidad cuando estén. Pendiente: el número de WhatsApp en `lib/config.ts`. Las tarjetas de patrones y cursos todavía no llevan a ninguna página (Etapas 4 y 8).
- **Rediseño (2026-12-22), falta que Juanma lo revise en celular, tablet y PC.** Sección 3 rehecha. Portada nueva con "Soy Silvina", Beneficios de tejer en grupo, Cómo comprar y Preguntas frecuentes (textos en los diccionarios, para que ella los revise); idiomas en una lista desplegable; pie con Instagram, Facebook y TikTok; WhatsApp con su logo en un botón redondo; páginas internas y panel con los colores nuevos. El login de Clerk se descarga recién cuando hace falta (`componentes/Sesion.tsx`). Lighthouse quedó sin medir después del rediseño.
- Encabezado (2026-12-22, pedido de Juanma): en mayúsculas, con Patrones, Clases (lista: Presenciales y Virtuales) y Cómo comprar a la vista; el resto va en "Más", con "Mis compras" y "Panel" si hay sesión. Página `/contacto`: arma el mensaje y lo abre en WhatsApp; el sitio no recibe ni guarda nada.

### Etapa 2: base de datos y esqueleto del panel
- Esquema de Drizzle y migraciones en D1, y rol admin en Clerk.
- Panel `/admin`, pensado para iPhone y iPad: navegación, listas y formularios grandes.
- Hecho (2026-12-19), falta que Juanma lo revise logueado en celular, tablet y PC. Las 10 tablas del modelo de datos están en D1 (`db/esquema.ts`, migraciones en `migraciones/`). Panel en español con Inicio (pagos pendientes y resumen), Ajustes (número de WhatsApp, funcionando) y secciones vacías para Pagos, Horarios, Patrones y Cursos. El sitio público quedó en el grupo de rutas `(sitio)`.

### Etapa 3: clases presenciales
- La mamá carga, edita y desactiva horarios y marca si hay cupo.
- Sección pública con botón de WhatsApp que arma el mensaje ("Hola, quiero consultar por la clase del martes 14:00 en Oveja Reina").
- Hecho (2026-12-19), falta que Juanma lo pruebe logueado. Panel: lista con «Hay lugar / Completo» de un toque, editar, ocultar/mostrar y borrar (con confirmación), y formulario para agregar. Sitio: solo horarios activos, ordenados por día y hora, con «Consultar» por horario; si no hay ninguno, invita a escribir por WhatsApp. La nota del horario es interna.

### Etapa 4: patrones (sin pagos)
- Alta y edición en el panel: textos, portada, datos, PDF por idioma (a R2) y bloques extra.
- Catálogo y página del patrón con visor pdf.js. Los patrones gratis piden iniciar sesión.
- 4A hecha (2026-12-19), falta que Juanma la pruebe: panel de patrones (crear, foto de portada achicada en el celular, PDF por idioma a R2, nombre y descripción en 3 idiomas, precio o gratis, dificultad, categoría, aguja, medidas, materiales, material extra con video de YouTube, link o texto, publicar con chequeo de lo que falta, borrar solo si no tiene compras). Medidor de espacio en el panel: aviso desde 8 GB y freno a los 9,5 GB (sin límite por archivo; Cloudflare corta en 100 MB por subida).
- 4B hecha (2026-12-19), falta que Juanma la pruebe: catálogo `/patrones`, página de cada patrón con visor pdf.js (dibuja las páginas a medida que se ven y libera las lejanas, pensado para la memoria del iPhone), botón de descarga, material extra (YouTube sin cookies, links, textos) y la home con los 4 patrones publicados más recientes. El PDF sale por `/api/patrones/[slug]/pdf`, que verifica acceso en el servidor: admin siempre, gratis con sesión iniciada, pagos solo con compra aprobada (Etapa 6). Los borradores solo los ve la admin. El botón «Comprar» queda desactivado hasta la Etapa 6, con link a WhatsApp.

### Etapa 5: traducción automática
- Botón "Traducir" en el panel (DeepL) y marca de "revisado" por idioma.
- Pendiente por decisión de Juanma (2026-12-19). Mientras tanto, el inglés y el portugués se cargan a mano en el panel o se muestra el español.

### Etapa 6: compras con pago manual (transferencia o efectivo)
- En el panel, la mamá carga los datos que se muestran para pagar: alias, titular y, si quiere, CBU. Solo lo necesario.
- Botón "Comprar" → la clienta elige "Transferencia" o "Efectivo" → se crea la compra `pendiente` y se muestran los datos para pagar, el monto en pesos y el número de compra.
- La clienta puede avisar "Ya pagué" con una nota (a nombre de quién transfirió) y tiene un botón de WhatsApp con el número de compra ya escrito, para mandar el comprobante o coordinar el efectivo.
- Panel "Pagos": lista de pendientes (clienta, producto, monto, método, fecha y nota) con dos botones, "Confirmar pago" (habilita el contenido) y "Rechazar". También muestra el historial de pagos confirmados.
- Sección "Mis compras" para la clienta, con el estado de cada compra ("Esperando confirmación del pago" o "Listo").
- Hecha (2026-12-19), falta que Juanma la pruebe. Etapa 4 probada por Juanma en PC y celular. Rutas: `/comprar/[slug]` (elegir método), `/compras/[id]` (datos para pagar, "Ya pagué" con nota, WhatsApp con el número de compra), `/compras` (Mis compras). Panel → Pagos confirma o rechaza; un rechazo se puede corregir con "Confirmar igual". Si ya hay una compra pendiente del mismo producto, se reusa. El monto sale siempre de la base. Columna nueva `compras.aviso_pago_en` (migración 0002, aplicada en local y remoto).

- **Compra sin cuenta, solo patrones (2026-12-31).** La clienta deja su email y recibe un link personal: `/compra?clave=…`. Ahí ve los datos para pagar, avisa que pagó y, con el pago confirmado, abre el patrón. No vence; se corta si la compra se marca como reembolsada.
  - Hasta tener dominio, el email lo manda la mamá: al confirmar el pago, Panel → Pagos muestra «Falta mandar por email», con un botón que abre su correo con el mensaje escrito. Con `RESEND_API_KEY` sale solo y se anota en `compras.enviado_en`.
  - `usuario_id` queda vacío en esas compras. Código: `lib/compras.ts`, `lib/acceso.ts` y `lib/emails.ts`. Migración `0010_compra_sin_cuenta`.
  - Los 10 días para arrepentirse corren desde que se mandó el link.

### Etapa 7: marca de agua y descarga
- El PDF se genera con el email de la compradora (pdf-lib), detrás de una ruta que verifica la compra. Lo usan tanto el visor como el botón de descarga.
- Hecha (2026-12-19), falta que Juanma la pruebe. Decisión de Juanma: la marca se pone **en el navegador**, no en el servidor, porque pdf-lib tarda ~30 ms de CPU por PDF y el plan gratis de Workers corta a los 10 ms. Es un disuasivo: alguien con conocimientos técnicos podría bajar el PDF sin marca desde la ruta protegida. Si algún día se pasa a Workers Paid (USD 5/mes), se mueve `marcarPdf` (lib/marcaAgua.ts) a la ruta `/api/patrones/[slug]/pdf`. Texto: "Para uso personal de {email}", en diagonal rosa suave y al pie de cada página, en el visor y en la descarga.

### Etapa 8: cursos grabados
- Módulos y clases con videos de YouTube no listados y material adjunto, visibles solo para quien compró.
- Hecha (2026-12-20), falta que Juanma la pruebe. Panel → Cursos: crear, foto, textos en 3 idiomas, precio o gratis, dificultad, categoría; módulos y clases con orden (subir/bajar), cada clase con link de YouTube, minutos, descripción y un PDF de material opcional (R2, `cursos/{id}/clase-{clase}-...pdf`). Publicar exige nombre, foto, una clase con video y precios. Sitio: `/cursos`, `/cursos/[slug]` (temario visible para todos, sin los IDs de video) y `/cursos/[slug]/clases/[clase]` (solo con acceso: video youtube-nocookie, material con marca de agua, anterior/siguiente, temario al costado). Material por `/api/cursos/[slug]/clases/[clase]/material`, con verificación de acceso. La compra usa el mismo flujo que los patrones; los textos de compra quedaron neutros. Límite conocido: un video no listado lo puede ver cualquiera que tenga el link.

### Etapa 9: dominio y emails
- **Newsletter: se sacó el 2026-12-22 por pedido de Juanma, al menos por ahora**, del sitio público y del panel (sección Novedades). Las tablas `suscriptores` y `novedades` quedaron en la base, con sus datos y sin uso: no hay que borrarlas. Para recuperarlo, el código está en git hasta el commit `039080c`.
- Comprar el dominio `.com` en Cloudflare Registrar (queda en la misma cuenta que el hosting, al costo y con privacidad de WHOIS gratis), conectarlo al sitio y configurar Email Routing (`silvi@…` → Gmail de María Silvina). Para que responda con esa misma dirección: Gmail "Enviar como" con el SMTP de Resend y una clave aparte, solo de envío.
- Resend: emails de "Compra confirmada" y "Transferencia aprobada".
- **En pausa hasta comprar el dominio (decisión de Juanma, 2026-12-22).** Orden: 1) comprar `poramoralartebb.com`, 2) Email Routing `silvi@` → Gmail, 3) Resend con el dominio verificado y clave, 4) Gmail "Enviar como" `silvi@` (sin hacerla predeterminada).
- Código hecho (2026-12-22). Falta la parte de cuentas (dominio, Email Routing, Resend) y que Juanma lo pruebe. Mientras no exista `RESEND_API_KEY`, los emails están apagados y el resto del sitio funciona igual.
  - `lib/resend.ts` (API con `fetch`), `lib/emails.ts` (plantilla y aviso de compra). Migración `0003_emails_y_novedades`.
  - Un solo email de compra: sale cuando la admin confirma el pago, en el idioma en el que compró (`compras.idioma`). Si falla, la compra queda aprobada igual y el error va a los logs. PayPal (Etapa 11) usa el mismo.
  - Pendiente al conectar el dominio: cambiar `SITIO_URL` en `lib/config.ts`, agregar el dominio en `wrangler.jsonc` y hacer que `puente/` redirija al dominio nuevo (el código está comentado ahí).
  - Visitas: Cloudflare Web Analytics (gratis, sin cookies), con el código en `app/[lang]/(sitio)/layout.tsx`. Mide solo `poramoralarte.pages.dev`. Al conectar el dominio, agregarlo como sitio nuevo en Web Analytics y cambiar el token.

### Etapa 10: Instagram
- Conectar la cuenta con la app de Meta, guardar el token y refrescar los posteos con Cron, y avisar por email si falla.
- **Terminada (2026-12-22).** La cuenta @poramoralartebb está conectada y la home muestra sus últimos posteos (8 en carrusel desde el 2026-12-30). El aviso por email empieza a funcionar con la Etapa 9 (Resend) y con el "Email para avisos" cargado en Ajustes.
  - `lib/instagram.ts` hace todo; `worker.ts` es la entrada del Worker (sitio de OpenNext + tarea programada, cada 6 horas, en `wrangler.jsonc`).
  - El token vive en la tabla `ajustes` para poder cambiarlo desde el panel. Es un token de "usuario del sistema" y no vence. Las fotos se copian a R2 (`instagram/`), porque las direcciones de Instagram vencen.
  - App de Meta: "Por Amor al Arte Web", con *API setup with Unified login* (el login con Instagram ya no existe para apps nuevas) y expiración *Never*. Permisos: solo `instagram_basic` y `instagram_manage_messages`, que Meta exige; el sitio solo lee posteos.
  - Si falla más de un día: aviso en el Inicio del panel y email (este último necesita Resend, Etapa 9).
  - Ojo con el tamaño: el Worker pesa 2,5 MB comprimido (2026-12-22) y el plan gratis permite 3 MB. Revisarlo con `npx wrangler deploy --dry-run` antes de sumar librerías.

### Etapa 11: PayPal
- **Decisión de Juanma (2026-12-22): PayPal se usa como un alias.** La clienta manda los dólares a mano a la cuenta Personal de la mamá y ella controla todo desde "Pagos". Se había hecho una integración con la API (requiere cuenta Business) y se borró; quedó en el historial de git, en los commits `f491e40` a `edb088f`.
- En Panel → Ajustes → PayPal se carga el link `paypal.me` (no el email: con email no se puede precargar el monto). El sitio le agrega el monto de cada compra (`paypal.me/nombre/10USD`). Vacío = el sitio no ofrece PayPal.
- "Pagos": cada estado tiene su color (por confirmar, confirmado, reembolsado, rechazado). "Marcar como reembolsado" quita el acceso, y se puede deshacer. No mueve plata: la devolución la hace ella por su cuenta. Se busca por email o número de compra.
- `compras.visto_en` y `compras.descargado_en`: primera vez que la clienta abrió y descargó lo que compró. Se ven en "Pagos" y sirven como prueba de entrega ante un reclamo. Mencionarlo en la política de privacidad (Etapa 12).

### Etapa 12: legales y lanzamiento
- **Hecho (2026-12-22), como borrador para que lo revise un profesional:** `/terminos`, `/privacidad` y `/arrepentimiento`, en los tres idiomas (textos en `lib/legales/`). Si cambian los términos, cambiar `VERSION_TERMINOS`: cada compra guarda la versión que aceptó.
- **Devoluciones (decisión de Juanma y su mamá):** no hay reembolsos si el producto se entregó bien. Excepciones que exige la ley: se arrepiente dentro de los 10 días corridos y no lo abrió ni descargó, o el producto tiene una falla. La admin igual puede reembolsar cuando quiera.
- Botón de arrepentimiento: lo rige la Disposición 954/2025 (reemplazó a la Resolución 424/2020) y la complementa la 3/2026. Es el cuarto link legal del pie, en negrita y más grande a propósito: la Justicia confirmó una multa por mostrarlo igual que los otros links. Pide email y producto; el teléfono es opcional. No puede pedir cuenta, da un código al instante y hay que responder en 24 horas. Los pedidos se ven en "Pagos", con lo que corresponde según la política.
- Los términos se aceptan con una casilla al comprar: navegar no es aceptar (Disposición 377/2026).
- Los textos legales llevan solo lo obligatorio. La política de privacidad nombra a los proveedores por categoría, sin marcas: la Ley 25.326 (art. 6) lo permite.
- Sin aviso de cookies: el sitio solo usa las de sesión.
- **Falta, para consultar con un profesional:** nombre, CUIT/CUIL, email y horario de atención en Ajustes; qué domicilio publicar (la norma pide uno y la dirección de la casa no se publica); "Precio sin impuestos nacionales" (Resolución 4/2025); Data Fiscal (Formulario 960); inscripción de la base de datos en la AAIP (gratis, por TAD).
- Claves de producción de Clerk (necesitan el dominio) y borrar los productos de prueba.
- Cargar la cuenta de PayPal en Ajustes, revisar los textos y hacer una compra real de prueba por cada método.

## 6. Tareas fuera del código (en paralelo)

- [x] **Dominio:** elegido `poramoralartebb.com` (sin registros DNS al 2026-12-18; confirmar que siga libre al comprarlo en la Etapa 9).
- [ ] **Fiscal:** consultar con un contador cómo cobrar siendo jubilada (por ejemplo, si le conviene el monotributo). Las transferencias que recibe una cuenta también son visibles para ARCA.
- [ ] **PayPal:** cuenta a nombre de la mamá: usa la Personal que ya tiene. Falta verificar cómo retira la plata; según Wise, ahora se puede a cualquier banco argentino, en pesos.
- [ ] **Cuentas:** Cloudflare y Clerk (una app nueva) para la Etapa 0; DeepL y Resend más adelante.
- [ ] **Contenido:** texto "Acerca de mí" y primeros patrones en PDF (nombre y WhatsApp ya están).

### Para pedirle a María Silvina
Lista que va armando Juanma; se tacha cuando llega.
- [x] **Foto de ella** en buena calidad, para "Soy Silvina" (llegó el 2026-12-22: `public/fotos/silvina.webp`).
- [ ] **Foto para el medio de "Clases personalizadas" y "Clases virtuales"** (hoy hay un dibujo de una compu con un ovillo).
- [ ] **Reabrir "Patrones y Cursos"** (hoy dice que muy pronto habrá novedades) y decidir cómo llega la clienta a los catálogos.
- [ ] **Fotos de sus tejidos** en buena calidad, los originales del teléfono (las de Instagram llegan a 640 px).
- [ ] **Datos bancarios para recibir transferencias:** alias, titular y, si quiere, CBU. Los carga ella en Panel → Ajustes.

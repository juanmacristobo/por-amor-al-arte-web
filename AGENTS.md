# AGENTS.md — Por Amor Al Arte

Tienda online de tejidos artesanales. Es una necesidad real de la dueña (la mamá de Juanma) y también un proyecto personal de él. Se despliega con usuarios y pagos reales, así que los errores en plata, stock y permisos importan.

Este archivo es la fuente de verdad para cualquier agente de IA (Antigravity, OpenCode, Claude Code, etc.). Si algo de acá choca con lo que asumirías por defecto, gana este archivo.

## 1. Qué es el proyecto

- **Una sola app** (monolito modular) que reúne lo que en el proyecto "Groovy Music Store" eran 4 apps separadas: payments, seller, buyer y shipping.
- **Una sola vendedora**: no es un marketplace. La plata de cada pago va directo a su cuenta de Mercado Pago; no hay comisión propia, retención ni acreditación diferida.
- **Dos perspectivas**:
  - **Comprador**: ve el catálogo, compra piezas en stock, solicita encargos, paga y sigue sus pedidos.
  - **Admin (la dueña)**: carga y edita productos, cambia stock/precio/descripción, ve pagos, gestiona pedidos pendientes, presupuesta encargos y despacha envíos.
- Se basa en `payments-app-nextjs` y `control-plane-nextjs` (mismo stack y convenciones).

## 2. Stack

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS 4, `@heroicons/react`
- PostgreSQL en Neon, Prisma 6 (`prisma-client-js`)
- Clerk (autenticación y roles)
- Mercado Pago Checkout Pro (`mercadopago` v3)
- Zod (validación de formularios y entradas)
- Despliegue en Vercel
- Almacenamiento de imágenes: **pendiente de decidir** (Vercel Blob o Cloudinary)

Next.js 16 cambió cosas respecto de versiones anteriores (por ejemplo, `middleware.ts` pasó a llamarse `proxy.ts`). Ante la duda, consultar la documentación de la versión instalada antes de asumir cómo funciona una API.

## 3. Estructura de carpetas

```
prisma/
  schema.prisma · seed.ts · migrations/
src/
  proxy.ts                      protege /admin (o middleware.ts, según versión)
  app/
    (tienda)/                   perspectiva COMPRADOR
      productos/ · productos/[slug]/ · carrito/ · checkout/
      solicitar-encargo/[slug]/ · mis-pedidos/ · mis-pedidos/[id]/
    (admin)/admin/              perspectiva ADMIN
      productos/ · pedidos/ · encargos/[id]/ · pagos/ · envios/
    pago/exitoso|fallido|pendiente/
    api/pagos/                  checkout · webhook · confirmar · [id]/refund
    sign-in/ · sign-up/ · no-autorizado/
    ui/                         componentes compartidos (tablas, paginación, buscador)
  hooks/                        usePolling.ts
  lib/
    prisma.ts · mercadopago.ts · constants.ts
    catalogo/ · pedidos/ · pagos/ · envios/     lógica de negocio por dominio
```

## 4. Convenciones (heredadas de payments-app-nextjs)

- Rutas y carpetas de dominio **en español** (`mis-pedidos`, `no-autorizado`). Términos técnicos del framework en inglés.
- **Route groups** entre paréntesis para separar layouts: `(tienda)` y `(admin)`.
- Un `loading.tsx` por ruta que consulta datos.
- **Server Actions** en un `actions.ts` pegado a la página que las usa.
- Componentes específicos de una página, pegados a esa página. Los compartidos van en `app/ui/`.
- Server Components por defecto; `"use client"` solo cuando haga falta interactividad.
- La lógica de negocio va en `lib/<dominio>/`, no dentro de los componentes ni de las páginas.
- Campos y variables en camelCase; modelos de Prisma en español (PascalCase).
- TypeScript estricto: sin `any`. Validar con Zod todo dato que venga del navegador.
- UI y textos en español rioplatense, mobile-first (la admin probablemente use el celular).

## 5. Reglas de negocio (no negociables)

**Productos y stock**
- `Producto.tipo` es `STOCK` (pieza hecha) o `ENCARGO` (a pedido, con `diasConfeccion`).
- **El público nunca ve la cantidad de stock.** Las páginas de la tienda reciben un DTO reducido con `disponible: boolean`, jamás el objeto completo del producto. Solo el admin ve `stock`.
- El stock disponible es `stock` menos las reservas vigentes. Las reservas y el descuento de stock se hacen dentro de una **transacción** de Prisma. El stock nunca puede quedar negativo.
- Los productos no se borran, se desactivan (`activo = false`).

**Dinero**
- Importes siempre en `Decimal`, nunca `Float` ni `number` para cálculos. Todos los importes se calculan **en el servidor**; nunca confiar en precios que manda el navegador.
- `ItemPedido` guarda una copia congelada del nombre y del precio al momento de la compra.
- `Pago.montoNeto` es informativo: lo que realmente ingresa tras las tarifas de Mercado Pago.

**Pagos (Mercado Pago)**
- El webhook debe ser **idempotente**: `Pago.mpPaymentId` es único y un aviso repetido no puede procesarse dos veces.
- Validar la firma del webhook con el secreto configurado.
- No confiar en los parámetros de las `back_urls` (`pago/exitoso|fallido|pendiente`): el estado real se confirma consultando a Mercado Pago.
- Un pedido puede tener varios `Pago` (seña + saldo, o reintentos).

**Encargos (precio variable)**
- Flujo: `SOLICITADO` → la admin define precio final y plazo (`Presupuesto`) → `PRESUPUESTADO` → el comprador acepta → `PENDIENTE_DE_PAGO` → `PAGADO` → `EN_CONFECCION` → `ENVIADO` → `ENTREGADO`.
- Camino de stock: `PENDIENTE_DE_PAGO` → `PAGADO` → `EN_PREPARACION` → `ENVIADO` → `ENTREGADO`.
- Salidas: `CANCELADO`, `RECHAZADO`, `REEMBOLSADO`.
- Las transiciones de estado válidas se definen en **un solo lugar** (`lib/pedidos/`) y todo cambio de estado pasa por ahí.

**Permisos**
- El rol admin vive en los metadatos públicos de Clerk (`role: "admin"`).
- `/admin` se protege en el proxy **y además se verifica el rol dentro de cada Server Action y route handler**. No alcanza con esconder botones ni con proteger solo la ruta.
- Un comprador solo puede ver sus propios pedidos (`clienteId` de Clerk).

## 6. Seguridad y secretos

- Las claves van en `.env` (ignorado por git). Mantener `.env.example` actualizado, solo con placeholders.
- Nunca commitear tokens, claves ni credenciales. Nunca publicar usuarios y contraseñas de admin en el README.
- Mercado Pago: credenciales de prueba mientras se desarrolla; las de producción son las de la cuenta de la dueña y no se comparten.

## 7. Comandos

```bash
npm run dev                      # desarrollo
npm run build && npm run lint    # verificación antes de subir
npx prisma migrate dev --name x  # crea y aplica una migración
npx prisma studio                # explorar la base
npm run seed                     # datos de ejemplo
```

## 8. Cómo trabajar en este repo

- Leer los archivos relevantes antes de modificarlos. Hacer cambios chicos y revisables.
- No instalar dependencias nuevas sin avisar y justificarlo.
- Juanma está aprendiendo: al introducir un concepto nuevo, explicarlo paso a paso y definirlo brevemente; repasar la definición de lo ya explicado si vuelve a aparecer.
- Las partes críticas (webhook, stock, permisos, cálculo de importes) se explican en detalle y se dejan para revisión antes de darlas por terminadas.
- Si un requisito es ambiguo, preguntar en lugar de inventar reglas de negocio.

## 9. Decisiones abiertas

- Encargos: ¿pago total al aceptar el presupuesto, o seña + saldo? (el modelo ya soporta ambos)
- Almacenamiento de imágenes: Vercel Blob o Cloudinary.
- Envíos: arrancar con carga manual del método y del código de seguimiento; integraciones con correos más adelante.
- Un encargo es un pedido propio (no se mezcla con piezas de stock en el mismo carrito). Confirmar.
- Notificaciones por email (presupuesto listo, pedido enviado): a definir.
- Reclamos y devoluciones: fuera de la primera versión.

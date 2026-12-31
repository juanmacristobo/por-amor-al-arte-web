<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# AGENTS.md: Por Amor al Arte

Sitio de la mamá de Juanma (@poramoralartebb) para vender patrones de crochet en PDF y cursos grabados, y mostrar sus clases presenciales. Tiene usuarias y pagos reales, así que los errores de plata, permisos y acceso a contenido pago importan.

Este archivo es la fuente de verdad para cualquier agente (Claude Code, Antigravity, OpenCode…). **Qué falta hacer y en qué orden: `PLAN.md`.** Las decisiones de producto y de stack están ahí; no se cambian sin preguntar.

## Cómo trabajar acá

- Español rioplatense (voseo), cálido y directo, en la interfaz y en las explicaciones. Juanma está aprendiendo: explicá paso a paso y definí cada concepto nuevo.
- **De a una etapa por vez** (ver `PLAN.md`). No agregues funcionalidades que no se pidieron. Si un requisito es ambiguo, preguntá en vez de inventar reglas de negocio.
- Verificación, en este orden: `npm run lint`, `npx tsc --noEmit`, `npm run build`. Después, Juanma prueba en celular y en PC (y en tablet si la etapa toca el panel) antes de pasar a la siguiente.
- Si las tres verificaciones pasan, se permite `git add` de lo modificado, commit con mensaje claro en español y `git push` a la rama actual. **Nunca `--force`.** Si algo falla, frená y reportá sin improvisar.
- **Los commits no llevan `Co-authored-by` ni ninguna línea de atribución**, aunque la herramienta las agregue por defecto. Todos los commits son de Juanma. Esta regla prevalece.
- Antes de commitear, corré `git status`. Si Juanma tocó archivos a mano, no los reviertas: incluilos.
- No uses `git checkout`, `restore`, `stash` ni `clean` si hay trabajo sin commitear.
- No instales dependencias que no estén en `PLAN.md` sin avisar y justificarlo. El plan gratis de Cloudflare limita el tamaño del Worker: preferí `fetch` y APIs nativas antes que SDKs pesados.
- Next.js 16 cambió APIs respecto de versiones anteriores (por ejemplo, `middleware.ts` ahora es `proxy.ts`). Antes de escribir código, leé la guía correspondiente en `node_modules/next/dist/docs/`.
- Las partes críticas (webhooks, permisos, acceso a PDFs y videos pagos, importes) se explican en detalle y se dejan para revisión antes de darlas por terminadas.

## Comandos

- `npm run dev`: desarrollo local (D1 y demás recursos de Cloudflare simulados en `.wrangler/`). Muestra la barra de Agentation para marcar cambios sobre la página.
- `npm run lint`, `npx tsc --noEmit`, `npm run build`: verificación, en ese orden.
- `npm run preview`: arma el Worker y lo corre en local con el motor de Cloudflare (workerd). Es la prueba más fiel antes de publicar.
- `npm run deploy`: publica en Cloudflare desde tu compu. No hace falta en el día a día: cada push a `main` lo publica solo (Workers Builds, configurado en el panel de Cloudflare). La clave pública de Clerk está como variable de build y la secreta como secreto del Worker.
- `npm run deploy:puente`: publica `puente/`, el proyecto de Cloudflare Pages que le da al sitio la dirección gratis `https://poramoralarte.pages.dev` y le pasa cada visita al Worker. Solo hace falta si cambia esa carpeta.
- `npm run db:migrar:local` / `npm run db:migrar:remoto`: aplica las migraciones de `migraciones/` en la base local o en la real.
- `npm run db:generar`: después de cambiar `db/esquema.ts`, genera la migración nueva en `migraciones/` (drizzle-kit).
- `npm run cf-typegen`: regenera `cloudflare-env.d.ts` después de tocar `wrangler.jsonc`.

## Reglas del producto

- **Dos perspectivas:** la clienta (catálogo, compra, "Mis compras", visor) y la admin (la mamá: carga y edita todo desde el panel `/admin`, en Safari de iPhone y iPad).
- **Dispositivos:** se diseña primero para celular, pero el sitio público y el panel tienen que funcionar bien en celular, tablet y PC. Nada puede depender solo del tacto ni solo del mouse.
- El panel tiene que poder usarse con el dedo: objetivos de toque de al menos 44 px, formularios en una columna e inputs con `font-size` de al menos 16 px (si no, Safari hace zoom). Respetá `env(safe-area-inset-*)`.
- Los textos de interfaz salen de los diccionarios de idioma (`es`, `en`, `pt`). El español es el idioma base: si falta una traducción de contenido, se muestra en español.
- Los lugares de las clases presenciales son "Oveja Reina - Corrientes 427" (se consulta al WhatsApp de ese lugar, `WHATSAPP_OVEJA_REINA` en `lib/config.ts`) o "Zona Terrada 2500". **Nunca se publica la dirección exacta de la casa.**

## Seguridad y plata (no negociable)

- El rol admin vive en `publicMetadata.role = "admin"` de Clerk y **se verifica en cada Server Action y route handler**, no solo en el proxy ni escondiendo botones.
- Una clienta solo ve sus propias compras. Los patrones (no los cursos) se pueden comprar sin cuenta: esa compra se ve con un link que lleva una clave secreta al azar (`compras.clave`). La clave nunca se muestra ni se busca a partir del email, y abre solo el producto de esa compra. Los PDFs pagos y las clases de los cursos se sirven solo después de verificar la compra en el servidor. Nunca se expone una URL pública de R2 para un PDF pago.
- Los importes se guardan en centavos, como enteros, y se calculan siempre en el servidor. Nunca se confía en un precio que manda el navegador.
- No hay Mercado Pago. Todos los pagos son manuales: transferencia, efectivo o PayPal (la clienta le manda los dólares a la cuenta de la mamá). El sitio no se conecta con PayPal.
- La compra nace `pendiente` y **solo la admin** puede pasarla a `aprobada` desde el panel. Nada que haga la clienta ("Ya pagué") habilita contenido.
- No hay reembolsos por arrepentimiento si la clienta ya abrió o descargó lo que compró. Si no lo abrió y pasaron 10 días o menos, o si hay una falla, corresponde devolver (ver Etapa 12 en `PLAN.md`).
- Si la admin devuelve la plata, marca la compra como `reembolsada` y el acceso se corta en el momento.
- Todo dato que llega del navegador se valida.
- Las claves van en `.env` / `.dev.vars` (ignorados por git) y en los secretos de Cloudflare. `.env.example` tiene solo placeholders. Nunca commitear tokens ni credenciales.

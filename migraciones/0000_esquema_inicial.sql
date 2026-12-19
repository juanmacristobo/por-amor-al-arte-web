CREATE TABLE `ajustes` (
	`clave` text PRIMARY KEY NOT NULL,
	`valor` text NOT NULL,
	`actualizado_en` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `bloques_extra` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`producto_id` integer NOT NULL,
	`orden` integer DEFAULT 0 NOT NULL,
	`tipo` text NOT NULL,
	`titulo` text DEFAULT '{}' NOT NULL,
	`contenido` text DEFAULT '{}' NOT NULL,
	`valor` text,
	FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `bloques_producto` ON `bloques_extra` (`producto_id`,`orden`);--> statement-breakpoint
CREATE TABLE `clases` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`modulo_id` integer NOT NULL,
	`orden` integer DEFAULT 0 NOT NULL,
	`titulo` text DEFAULT '{}' NOT NULL,
	`descripcion` text DEFAULT '{}' NOT NULL,
	`youtube_id` text,
	`minutos` integer,
	`material_clave_r2` text,
	FOREIGN KEY (`modulo_id`) REFERENCES `modulos`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `clases_modulo` ON `clases` (`modulo_id`,`orden`);--> statement-breakpoint
CREATE TABLE `compras` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`usuario_id` text NOT NULL,
	`email` text NOT NULL,
	`producto_id` integer NOT NULL,
	`metodo` text NOT NULL,
	`estado` text DEFAULT 'pendiente' NOT NULL,
	`monto_centavos` integer NOT NULL,
	`moneda` text NOT NULL,
	`id_externo` text,
	`nota_clienta` text,
	`aprobada_por` text,
	`aprobada_en` text,
	`creado_en` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `compras_id_externo_unico` ON `compras` (`id_externo`);--> statement-breakpoint
CREATE INDEX `compras_usuario` ON `compras` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `compras_estado` ON `compras` (`estado`);--> statement-breakpoint
CREATE TABLE `horarios` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`lugar` text NOT NULL,
	`dia` text NOT NULL,
	`hora` text NOT NULL,
	`hay_cupo` integer DEFAULT true NOT NULL,
	`nota` text,
	`activo` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE `modulos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`producto_id` integer NOT NULL,
	`orden` integer DEFAULT 0 NOT NULL,
	`titulo` text DEFAULT '{}' NOT NULL,
	FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `modulos_producto` ON `modulos` (`producto_id`,`orden`);--> statement-breakpoint
CREATE TABLE `pdfs_patron` (
	`producto_id` integer NOT NULL,
	`idioma` text NOT NULL,
	`clave_r2` text NOT NULL,
	`nombre_archivo` text NOT NULL,
	`bytes` integer NOT NULL,
	PRIMARY KEY(`producto_id`, `idioma`),
	FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `productos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tipo` text NOT NULL,
	`slug` text NOT NULL,
	`estado` text DEFAULT 'borrador' NOT NULL,
	`gratis` integer DEFAULT false NOT NULL,
	`precio_ars_centavos` integer,
	`precio_usd_centavos` integer,
	`portada` text,
	`dificultad` text,
	`categoria` text,
	`datos` text DEFAULT '{}' NOT NULL,
	`orden` integer DEFAULT 0 NOT NULL,
	`creado_en` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`actualizado_en` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `productos_slug_unico` ON `productos` (`slug`);--> statement-breakpoint
CREATE INDEX `productos_tipo_estado` ON `productos` (`tipo`,`estado`);--> statement-breakpoint
CREATE TABLE `suscriptores` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`idioma` text NOT NULL,
	`confirmado` integer DEFAULT false NOT NULL,
	`token_baja` text NOT NULL,
	`creado_en` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `suscriptores_email_unico` ON `suscriptores` (`email`);--> statement-breakpoint
CREATE TABLE `textos_producto` (
	`producto_id` integer NOT NULL,
	`idioma` text NOT NULL,
	`titulo` text NOT NULL,
	`descripcion` text DEFAULT '' NOT NULL,
	`revisado` integer DEFAULT false NOT NULL,
	PRIMARY KEY(`producto_id`, `idioma`),
	FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON UPDATE no action ON DELETE cascade
);

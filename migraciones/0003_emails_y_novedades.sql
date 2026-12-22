CREATE TABLE `novedades` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`clave` text NOT NULL,
	`asunto` text NOT NULL,
	`mensaje` text NOT NULL,
	`destinatarias` integer NOT NULL,
	`enviada_por` text NOT NULL,
	`creado_en` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `novedades_clave_unica` ON `novedades` (`clave`);--> statement-breakpoint
ALTER TABLE `compras` ADD `idioma` text DEFAULT 'es' NOT NULL;--> statement-breakpoint
ALTER TABLE `suscriptores` ADD `confirmacion_enviada_en` text;
CREATE TABLE `arrepentimientos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`codigo` text NOT NULL,
	`email` text NOT NULL,
	`numero_compra` integer,
	`idioma` text DEFAULT 'es' NOT NULL,
	`resuelto_por` text,
	`resuelto_en` text,
	`creado_en` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `arrepentimientos_codigo_unico` ON `arrepentimientos` (`codigo`);--> statement-breakpoint
CREATE INDEX `arrepentimientos_email` ON `arrepentimientos` (`email`);--> statement-breakpoint
ALTER TABLE `compras` ADD `terminos_version` text;
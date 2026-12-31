ALTER TABLE `compras` ADD `clave` text;--> statement-breakpoint
ALTER TABLE `compras` ADD `enviado_en` text;--> statement-breakpoint
CREATE UNIQUE INDEX `compras_clave` ON `compras` (`clave`);
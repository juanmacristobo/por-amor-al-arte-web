DROP INDEX `compras_id_externo_unico`;--> statement-breakpoint
ALTER TABLE `compras` DROP COLUMN `id_externo`;--> statement-breakpoint
ALTER TABLE `compras` DROP COLUMN `cobrado_en`;
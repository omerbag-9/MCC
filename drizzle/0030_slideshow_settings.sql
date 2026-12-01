-- Every slideshow now has its own photos and speed, set in the admin: a project's card (Projects
-- page) and its page header separately, and the Projects page header (Website content). They start
-- at the speed they had until now, the home page slideshow's.
ALTER TABLE `projects` ADD `header_slide_keys` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `projects` ADD `slide_seconds` integer DEFAULT 6 NOT NULL;--> statement-breakpoint
ALTER TABLE `projects` ADD `header_slide_seconds` integer DEFAULT 6 NOT NULL;--> statement-breakpoint
UPDATE `projects` SET `slide_seconds` = coalesce((SELECT `hero_slide_seconds` FROM `settings` WHERE `id` = 1), 6), `header_slide_seconds` = coalesce((SELECT `hero_slide_seconds` FROM `settings` WHERE `id` = 1), 6);--> statement-breakpoint
UPDATE `settings` SET `content` = json_set(`content`, '$.projectsSlidesSeconds', CAST(`hero_slide_seconds` AS TEXT)) WHERE `id` = 1;

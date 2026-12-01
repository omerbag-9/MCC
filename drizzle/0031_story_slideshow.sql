-- The "About the project" section of a project page can now slide too, with its own photos and
-- speed (Admin -> Projects -> a project -> Details). Every slideshow's time per photo is now 1 to 10
-- seconds, and a new one starts at 4: a time saved above 10 becomes 10.
ALTER TABLE `projects` ADD `story_slide_keys` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `projects` ADD `story_slide_seconds` integer DEFAULT 4 NOT NULL;--> statement-breakpoint
UPDATE `projects` SET `slide_seconds` = min(max(`slide_seconds`, 1), 10), `header_slide_seconds` = min(max(`header_slide_seconds`, 1), 10);--> statement-breakpoint
UPDATE `settings` SET `hero_slide_seconds` = min(max(`hero_slide_seconds`, 1), 10);--> statement-breakpoint
UPDATE `settings` SET `content` = json_set(`content`, '$.projectsSlidesSeconds', CAST(min(max(CAST(json_extract(`content`, '$.projectsSlidesSeconds') AS INTEGER), 1), 10) AS TEXT)) WHERE `id` = 1 AND json_extract(`content`, '$.projectsSlidesSeconds') IS NOT NULL;

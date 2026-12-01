-- Each project can now choose the photos that slide in its card on the Projects page and behind the
-- title of its own page (Admin -> Projects -> Photos, "In the slideshow"). Empty: the cover and the
-- next four photos in gallery order.
ALTER TABLE `projects` ADD `slide_keys` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
-- The home page's "Project facts" section is hidden; Admin -> Website content can show it again.
UPDATE `settings` SET `content` = json_set(`content`, '$.showFacts', '0') WHERE `id` = 1;

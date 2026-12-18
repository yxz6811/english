CREATE TABLE IF NOT EXISTS `study_progress` (
	`owner` text PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`state` text NOT NULL,
	`updated_at` integer NOT NULL,
	`request_id` text NOT NULL
);

CREATE TABLE `strategic_leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`company` varchar(180),
	`email` varchar(320),
	`phone` varchar(40) NOT NULL,
	`profile` varchar(80) NOT NULL,
	`pains` json NOT NULL,
	`interests` json NOT NULL,
	`timing` varchar(80),
	`notes` text,
	`source` varchar(64) NOT NULL DEFAULT 'site-triage',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `strategic_leads_id` PRIMARY KEY(`id`)
);

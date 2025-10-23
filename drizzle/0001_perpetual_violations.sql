CREATE TABLE `generatedKits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`purchaseId` int NOT NULL,
	`userId` int NOT NULL,
	`completenessScore` int,
	`categoryRecommendations` text,
	`optimizedDescription` text,
	`photoStrategy` text,
	`reviewStrategy` text,
	`qaRecommendations` text,
	`websiteHtml` text,
	`websiteContent` text,
	`schemaMarkup` text,
	`implementationGuide` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `generatedKits_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `purchases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`businessName` varchar(255) NOT NULL,
	`businessAddress` text NOT NULL,
	`businessPhone` varchar(50),
	`businessWebsite` varchar(500),
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`paymentId` varchar(255),
	`amount` int NOT NULL DEFAULT 4900,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `purchases_id` PRIMARY KEY(`id`)
);

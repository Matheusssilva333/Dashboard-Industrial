CREATE TABLE `registros_industriais` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`producao` decimal(10,2) NOT NULL,
	`setor` varchar(100) NOT NULL,
	`categoria` varchar(100) NOT NULL,
	`periodo` date NOT NULL,
	`eficiencia` decimal(5,2) DEFAULT '0',
	`receita` decimal(12,2) NOT NULL,
	`meta` decimal(10,2) DEFAULT '0',
	`descricao` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `registros_industriais_id` PRIMARY KEY(`id`)
);

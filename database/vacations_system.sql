CREATE DATABASE IF NOT EXISTS `vacations_system` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `vacations_system`;

CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_name` varchar(50) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `role_name` (`role_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `roles` (`id`, `role_name`, `created_at`, `updated_at`) VALUES
(1, 'User', NOW(), NOW()),
(2, 'Admin', NOW(), NOW());

CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `username` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role_id` int NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `username` (`username`),
  KEY `role_id` (`role_id`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `users` (`id`, `first_name`, `last_name`, `email`, `username`, `password`, `role_id`, `created_at`, `updated_at`) VALUES
(1, 'Admin', 'User', 'admin@vacations.com', 'admin', '$2a$10$/bqjthJEbKRBKviyPKcz.O.rcALw7b47sVDRIUEDAZlpbLUr01sD2', 2, NOW(), NOW()),
(2, 'John', 'Doe', 'john@example.com', 'john', '$2a$10$/bqjthJEbKRBKviyPKcz.O.rcALw7b47sVDRIUEDAZlpbLUr01sD2', 1, NOW(), NOW()),
(3, 'Jane', 'Smith', 'jane@example.com', 'jane', '$2a$10$/bqjthJEbKRBKviyPKcz.O.rcALw7b47sVDRIUEDAZlpbLUr01sD2', 1, NOW(), NOW());

CREATE TABLE `vacations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `destination` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `image_file_name` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `vacations` (`id`, `destination`, `description`, `start_date`, `end_date`, `price`, `image_file_name`, `created_at`, `updated_at`) VALUES
(1, 'Paris, France', 'Experience the City of Light! Visit the Eiffel Tower, Louvre Museum, and enjoy French cuisine.', '2025-06-01', '2025-06-08', 1500.00, NULL, NOW(), NOW()),
(2, 'Tokyo, Japan', 'Explore ancient temples, modern technology, and amazing Japanese culture.', '2025-07-15', '2025-07-25', 2200.00, NULL, NOW(), NOW()),
(3, 'New York, USA', 'The city that never sleeps! Broadway shows, Times Square, and Central Park await.', '2025-05-10', '2025-05-17', 1800.00, NULL, NOW(), NOW()),
(4, 'Rome, Italy', 'Ancient history meets modern elegance. Visit the Colosseum, Vatican, and enjoy Italian food.', '2025-08-01', '2025-08-10', 1600.00, NULL, NOW(), NOW()),
(5, 'Bali, Indonesia', 'Tropical paradise with stunning beaches, temples, and vibrant culture.', '2025-09-05', '2025-09-15', 1200.00, NULL, NOW(), NOW()),
(6, 'London, England', 'Royal history, Big Ben, British Museum, and traditional afternoon tea.', '2025-06-20', '2025-06-27', 1700.00, NULL, NOW(), NOW()),
(7, 'Dubai, UAE', 'Luxury shopping, ultramodern architecture, and desert adventures.', '2025-10-01', '2025-10-08', 2000.00, NULL, NOW(), NOW()),
(8, 'Barcelona, Spain', 'Gaudí architecture, Mediterranean beaches, and fantastic tapas.', '2025-07-01', '2025-07-10', 1400.00, NULL, NOW(), NOW()),
(9, 'Amsterdam, Netherlands', 'Charming canals, historic buildings, world-class museums, and vibrant culture.', '2025-09-15', '2025-09-22', 1650.00, NULL, NOW(), NOW()),
(10, 'Prague, Czech Republic', 'Fairy-tale architecture, medieval streets, stunning castle, and rich history.', '2025-10-05', '2025-10-12', 1300.00, NULL, NOW(), NOW()),
(11, 'Sydney, Australia', 'Iconic Opera House, beautiful harbor, stunning beaches, and amazing wildlife.', '2025-11-01', '2025-11-14', 2500.00, NULL, NOW(), NOW()),
(12, 'Santorini, Greece', 'White-washed villages, blue-domed churches, spectacular sunsets, and crystal waters.', '2025-08-15', '2025-08-22', 1900.00, NULL, NOW(), NOW());

CREATE TABLE `followers` (
  `user_id` int NOT NULL,
  `vacation_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`user_id`, `vacation_id`),
  KEY `vacation_id` (`vacation_id`),
  CONSTRAINT `followers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `followers_ibfk_2` FOREIGN KEY (`vacation_id`) REFERENCES `vacations` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `followers` (`user_id`, `vacation_id`, `created_at`, `updated_at`) VALUES
(2, 1, NOW(), NOW()),
(2, 3, NOW(), NOW()),
(2, 5, NOW(), NOW()),
(3, 1, NOW(), NOW()),
(3, 2, NOW(), NOW()),
(3, 4, NOW(), NOW());

COMMIT;


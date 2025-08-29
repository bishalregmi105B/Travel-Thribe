-- User Authentication System Database Schema
-- This file contains the SQL commands to add user authentication to the existing tourism database

-- ========================================
-- USERS TABLE
-- ========================================

CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `email` varchar(120) NOT NULL UNIQUE,
  `password_hash` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `country` varchar(50) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('Male','Female','Other','Prefer not to say') DEFAULT NULL,
  
  -- Preferences
  `preferred_language` varchar(10) DEFAULT 'en',
  `currency_preference` varchar(3) DEFAULT 'USD',
  `newsletter_subscribed` boolean DEFAULT TRUE,
  `email_notifications` boolean DEFAULT TRUE,
  `activity_preferences` text DEFAULT NULL COMMENT 'JSON array of preferred activities',
  
  -- Account status
  `is_active` boolean DEFAULT TRUE,
  `email_verified` boolean DEFAULT FALSE,
  `last_login` datetime DEFAULT NULL,
  
  -- Timestamps
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  
  PRIMARY KEY (`id`),
  KEY `idx_users_email` (`email`),
  KEY `idx_users_is_active` (`is_active`),
  KEY `idx_users_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- USER FAVORITES TABLE
-- ========================================

CREATE TABLE `user_favorites` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_place_favorite` (`user_id`, `place_id`),
  KEY `idx_user_favorites_user_id` (`user_id`),
  KEY `idx_user_favorites_place_id` (`place_id`),
  
  CONSTRAINT `fk_user_favorites_user` 
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) 
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_user_favorites_place` 
    FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) 
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -- ========================================
-- -- USER BOOKINGS TABLE  
-- -- ========================================

-- CREATE TABLE `user_bookings` (
--   `id` int(11) NOT NULL AUTO_INCREMENT,
--   `user_id` int(11) NOT NULL,
--   `booking_type` enum('accommodation','local_service','guide_service') NOT NULL,
--   `service_id` int(11) NOT NULL COMMENT 'ID of the booked service (accommodation_id, local_service_id, or guide_service_id)',
--   `place_id` int(11) DEFAULT NULL COMMENT 'Related place if applicable',
  
--   -- Booking details
--   `booking_reference` varchar(50) NOT NULL UNIQUE,
--   `guest_count` int(11) NOT NULL DEFAULT 1,
--   `check_in_date` date NOT NULL,
--   `check_out_date` date DEFAULT NULL,
--   `duration_days` int(11) DEFAULT NULL,
  
--   -- Pricing
--   `base_price` decimal(10,2) NOT NULL,
--   `taxes` decimal(10,2) DEFAULT 0.00,
--   `fees` decimal(10,2) DEFAULT 0.00,
--   `discount` decimal(10,2) DEFAULT 0.00,
--   `total_amount` decimal(10,2) NOT NULL,
--   `currency` varchar(3) DEFAULT 'USD',
  
--   -- Status tracking
--   `booking_status` enum('pending','confirmed','completed','cancelled','refunded') DEFAULT 'pending',
--   `payment_status` enum('pending','paid','partially_paid','refunded','failed') DEFAULT 'pending',
--   `payment_method` varchar(50) DEFAULT NULL,
--   `payment_reference` varchar(100) DEFAULT NULL,
  
--   -- Contact details
--   `contact_name` varchar(100) NOT NULL,
--   `contact_email` varchar(120) NOT NULL,
--   `contact_phone` varchar(20) DEFAULT NULL,
--   `special_requests` text DEFAULT NULL,
  
--   -- Timestamps
--   `booked_at` timestamp NOT NULL DEFAULT current_timestamp(),
--   `confirmed_at` datetime DEFAULT NULL,
--   `completed_at` datetime DEFAULT NULL,
--   `cancelled_at` datetime DEFAULT NULL,
--   `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  
--   PRIMARY KEY (`id`),
--   UNIQUE KEY `booking_reference` (`booking_reference`),
--   KEY `idx_user_bookings_user_id` (`user_id`),
--   KEY `idx_user_bookings_place_id` (`place_id`),
--   KEY `idx_user_bookings_status` (`booking_status`),
--   KEY `idx_user_bookings_dates` (`check_in_date`, `check_out_date`),
--   KEY `idx_user_bookings_type_service` (`booking_type`, `service_id`),
  
--   CONSTRAINT `fk_user_bookings_user` 
--     FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) 
--     ON DELETE CASCADE ON UPDATE CASCADE,
--   CONSTRAINT `fk_user_bookings_place` 
--     FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) 
--     ON DELETE SET NULL ON UPDATE CASCADE
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- USER REVIEWS UPDATE
-- ========================================

-- Add user_id to existing place_reviews table if it doesn't exist
-- This links reviews to registered users (optional - anonymous reviews still allowed)

ALTER TABLE `place_reviews` 
ADD COLUMN `user_id` int(11) DEFAULT NULL AFTER `reviewer_country`,
ADD KEY `idx_place_reviews_user_id` (`user_id`),
ADD CONSTRAINT `fk_place_reviews_user` 
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) 
  ON DELETE SET NULL ON UPDATE CASCADE;

-- ========================================
-- USER ACTIVITY LOG
-- ========================================

CREATE TABLE `user_activity_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `action` varchar(50) NOT NULL COMMENT 'login, logout, view_place, book_service, etc.',
  `resource_type` varchar(50) DEFAULT NULL COMMENT 'place, accommodation, service, etc.',
  `resource_id` int(11) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `metadata` json DEFAULT NULL COMMENT 'Additional activity data',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  
  PRIMARY KEY (`id`),
  KEY `idx_user_activity_user_id` (`user_id`),
  KEY `idx_user_activity_action` (`action`),
  KEY `idx_user_activity_created_at` (`created_at`),
  
  CONSTRAINT `fk_user_activity_user` 
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) 
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- USER SESSIONS (for enhanced security)
-- ========================================

CREATE TABLE `user_sessions` (
  `id` varchar(128) NOT NULL,
  `user_id` int(11) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `last_activity` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `expires_at` timestamp NOT NULL,
  
  PRIMARY KEY (`id`),
  KEY `idx_user_sessions_user_id` (`user_id`),
  KEY `idx_user_sessions_expires_at` (`expires_at`),
  
  CONSTRAINT `fk_user_sessions_user` 
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) 
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- INDEXES FOR PERFORMANCE
-- ========================================

-- Additional indexes for common queries
CREATE INDEX `idx_users_name` ON `users` (`first_name`, `last_name`);
CREATE INDEX `idx_users_country` ON `users` (`country`);
CREATE INDEX `idx_users_preferences` ON `users` (`newsletter_subscribed`, `email_notifications`);

-- ========================================
-- SAMPLE DATA (Optional - for testing)
-- ========================================

-- Insert sample users for testing
INSERT INTO `users` (`first_name`, `last_name`, `email`, `password_hash`, `phone`, `country`, `activity_preferences`, `created_at`) VALUES
('John', 'Doe', 'john.doe@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+1-555-0123', 'United States', '["Adventure", "Mountains", "Trekking"]', NOW()),
('Jane', 'Smith', 'jane.smith@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+1-555-0124', 'Canada', '["Culture", "Photography", "Food Tours"]', NOW()),
('Raj', 'Patel', 'raj.patel@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+91-98765-43210', 'India', '["Wildlife", "Adventure", "Mountains"]', NOW()),
('Emma', 'Wilson', 'emma.wilson@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+44-20-7946-0958', 'United Kingdom', '["Culture", "Relaxation", "Mountains"]', NOW()),
('Hans', 'Mueller', 'hans.mueller@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+49-30-12345678', 'Germany', '["Adventure", "Trekking", "Photography"]', NOW());

-- Note: The password for all test users is "password123" (hashed with bcrypt)
-- In production, users should set their own strong passwords during registration

-- ========================================
-- USEFUL QUERIES FOR DEVELOPMENT
-- ========================================

-- Count users by country
-- SELECT country, COUNT(*) as user_count FROM users WHERE is_active = 1 GROUP BY country ORDER BY user_count DESC;

-- Get user activity summary
-- SELECT u.first_name, u.last_name, u.email, COUNT(ual.id) as activities, MAX(ual.created_at) as last_activity 
-- FROM users u 
-- LEFT JOIN user_activity_log ual ON u.id = ual.user_id 
-- GROUP BY u.id 
-- ORDER BY activities DESC;

-- Get popular places by favorites
-- SELECT p.name, COUNT(uf.id) as favorite_count 
-- FROM places p 
-- JOIN user_favorites uf ON p.id = uf.place_id 
-- GROUP BY p.id 
-- ORDER BY favorite_count DESC 
-- LIMIT 10;

-- ========================================
-- USER AUTHENTICATION SYSTEM SETUP
-- ========================================
-- This script adds complete user authentication to the Nepal Tourism database
-- 
-- Instructions:
-- 1. Make sure your MySQL server is running
-- 2. Connect to your tourism_db database
-- 3. Run this script: mysql -u root -p tourism_db < setup_user_authentication.sql
-- 4. Restart your Flask API server
-- 5. Test authentication endpoints

USE tourism_db;

-- ========================================
-- USERS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS `users` (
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

CREATE TABLE IF NOT EXISTS `user_favorites` (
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

-- ========================================
-- USER BOOKINGS TABLE  
-- ========================================

CREATE TABLE IF NOT EXISTS `user_bookings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `booking_type` enum('accommodation','local_service','guide_service','place_entry') NOT NULL,
  `service_id` int(11) NOT NULL COMMENT 'ID of the booked service',
  `place_id` int(11) DEFAULT NULL COMMENT 'Related place if applicable',
  
  -- Booking details
  `booking_reference` varchar(50) NOT NULL UNIQUE,
  `guest_count` int(11) NOT NULL DEFAULT 1,
  `check_in_date` date NOT NULL,
  `check_out_date` date DEFAULT NULL,
  `duration_days` int(11) DEFAULT NULL,
  
  -- Pricing
  `base_price` decimal(10,2) NOT NULL,
  `taxes` decimal(10,2) DEFAULT 0.00,
  `fees` decimal(10,2) DEFAULT 0.00,
  `discount` decimal(10,2) DEFAULT 0.00,
  `total_amount` decimal(10,2) NOT NULL,
  `currency` varchar(3) DEFAULT 'USD',
  
  -- Status tracking
  `booking_status` enum('pending','confirmed','completed','cancelled','refunded') DEFAULT 'pending',
  `payment_status` enum('pending','paid','partially_paid','refunded','failed') DEFAULT 'pending',
  `payment_method` varchar(50) DEFAULT NULL,
  `payment_reference` varchar(100) DEFAULT NULL,
  
  -- Contact details
  `contact_name` varchar(100) NOT NULL,
  `contact_email` varchar(120) NOT NULL,
  `contact_phone` varchar(20) DEFAULT NULL,
  `special_requests` text DEFAULT NULL,
  
  -- Timestamps
  `booked_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `confirmed_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_reference` (`booking_reference`),
  KEY `idx_user_bookings_user_id` (`user_id`),
  KEY `idx_user_bookings_place_id` (`place_id`),
  KEY `idx_user_bookings_status` (`booking_status`),
  KEY `idx_user_bookings_dates` (`check_in_date`, `check_out_date`),
  KEY `idx_user_bookings_type_service` (`booking_type`, `service_id`),
  
  CONSTRAINT `fk_user_bookings_user` 
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) 
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_user_bookings_place` 
    FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) 
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- UPDATE EXISTING REVIEWS TABLE
-- ========================================

-- Add user_id to existing place_reviews table if it doesn't exist
-- This links reviews to registered users (optional - anonymous reviews still allowed)

SET @column_exists = (
  SELECT COUNT(*) 
  FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_SCHEMA = 'tourism_db' 
    AND TABLE_NAME = 'place_reviews' 
    AND COLUMN_NAME = 'user_id'
);

SET @sql = IF(@column_exists = 0,
  'ALTER TABLE `place_reviews` 
   ADD COLUMN `user_id` int(11) DEFAULT NULL AFTER `reviewer_country`,
   ADD KEY `idx_place_reviews_user_id` (`user_id`),
   ADD CONSTRAINT `fk_place_reviews_user` 
     FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) 
     ON DELETE SET NULL ON UPDATE CASCADE',
  'SELECT "Column user_id already exists in place_reviews table"'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ========================================
-- USER ACTIVITY LOG
-- ========================================

CREATE TABLE IF NOT EXISTS `user_activity_log` (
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
-- PERFORMANCE INDEXES
-- ========================================

-- Additional indexes for common queries
CREATE INDEX IF NOT EXISTS `idx_users_name` ON `users` (`first_name`, `last_name`);
CREATE INDEX IF NOT EXISTS `idx_users_country` ON `users` (`country`);
CREATE INDEX IF NOT EXISTS `idx_users_preferences` ON `users` (`newsletter_subscribed`, `email_notifications`);

-- ========================================
-- DEMO DATA (Test Users)
-- ========================================

-- Insert sample users for testing (password is "password123" for all)
INSERT IGNORE INTO `users` (`first_name`, `last_name`, `email`, `password_hash`, `phone`, `country`, `activity_preferences`, `created_at`) VALUES
('John', 'Doe', 'john.doe@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+1-555-0123', 'United States', '["Adventure", "Mountains", "Trekking"]', NOW()),
('Jane', 'Smith', 'jane.smith@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+1-555-0124', 'Canada', '["Culture", "Photography", "Food Tours"]', NOW()),
('Raj', 'Patel', 'raj.patel@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+91-98765-43210', 'India', '["Wildlife", "Adventure", "Mountains"]', NOW()),
('Emma', 'Wilson', 'emma.wilson@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+44-20-7946-0958', 'United Kingdom', '["Culture", "Relaxation", "Mountains"]', NOW()),
('Hans', 'Mueller', 'hans.mueller@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+49-30-12345678', 'Germany', '["Adventure", "Trekking", "Photography"]', NOW()),
('Yuki', 'Tanaka', 'yuki.tanaka@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+81-3-1234-5678', 'Japan', '["Culture", "Mountains", "Photography"]', NOW()),
('Sarah', 'Johnson', 'sarah.johnson@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+1-555-0125', 'United States', '["Wildlife", "Adventure", "Relaxation"]', NOW()),
('Marco', 'Rossi', 'marco.rossi@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/VJBTsEF8JLvXaXFRy', '+39-06-1234-5678', 'Italy', '["Culture", "Food Tours", "Photography"]', NOW());

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

SELECT 'User Authentication System Setup Complete!' as Message,
       'Test login with any user above using password: password123' as Instructions,
       'API Endpoints available at: /api/v1/auth/' as Endpoints;

-- Show created tables
SHOW TABLES LIKE '%user%';

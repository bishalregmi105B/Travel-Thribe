-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 27, 2025 at 06:52 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `nepal_tourism`
--

DELIMITER $$
--
-- Procedures
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `UpdatePlaceRating` (IN `place_id_param` INT)   BEGIN
    UPDATE places 
    SET 
        average_rating = (
            SELECT COALESCE(AVG(rating), 0) 
            FROM place_reviews 
            WHERE place_id = place_id_param AND status = 'Approved'
        ),
        total_reviews = (
            SELECT COUNT(*) 
            FROM place_reviews 
            WHERE place_id = place_id_param AND status = 'Approved'
        )
    WHERE id = place_id_param;
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `cities`
--

CREATE TABLE `cities` (
  `id` int(11) NOT NULL,
  `state_id` int(11) DEFAULT NULL,
  `country_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `population` int(11) DEFAULT NULL,
  `elevation_meters` int(11) DEFAULT NULL,
  `timezone` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `countries`
--

CREATE TABLE `countries` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `iso_code` char(2) NOT NULL,
  `iso3_code` char(3) NOT NULL,
  `continent` varchar(50) NOT NULL,
  `currency_code` char(3) DEFAULT NULL,
  `phone_code` varchar(10) DEFAULT NULL,
  `timezone_offset` varchar(10) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `places`
--

CREATE TABLE `places` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `short_description` text DEFAULT NULL,
  `full_description` longtext DEFAULT NULL,
  `category_id` int(11) DEFAULT NULL,
  `city_id` int(11) DEFAULT NULL,
  `state_id` int(11) DEFAULT NULL,
  `country_id` int(11) NOT NULL,
  `address` text DEFAULT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `altitude_meters` int(11) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `opening_hours` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`opening_hours`)),
  `best_time_to_visit` varchar(100) DEFAULT NULL,
  `estimated_duration` varchar(50) DEFAULT NULL,
  `difficulty_level` enum('Easy','Moderate','Challenging','Expert') DEFAULT 'Easy',
  `entry_fee` decimal(10,2) DEFAULT NULL,
  `currency_code` char(3) DEFAULT 'USD',
  `is_free` tinyint(1) DEFAULT 0,
  `average_rating` decimal(3,2) DEFAULT 0.00,
  `total_reviews` int(11) DEFAULT 0,
  `popularity_score` int(11) DEFAULT 0,
  `view_count` int(11) DEFAULT 0,
  `has_parking` tinyint(1) DEFAULT 0,
  `has_restrooms` tinyint(1) DEFAULT 0,
  `has_restaurant` tinyint(1) DEFAULT 0,
  `has_gift_shop` tinyint(1) DEFAULT 0,
  `is_wheelchair_accessible` tinyint(1) DEFAULT 0,
  `allows_pets` tinyint(1) DEFAULT 0,
  `has_wifi` tinyint(1) DEFAULT 0,
  `has_guided_tours` tinyint(1) DEFAULT 0,
  `status` enum('Draft','Published','Archived') DEFAULT 'Draft',
  `featured` tinyint(1) DEFAULT 0,
  `verified` tinyint(1) DEFAULT 0,
  `created_by` int(11) DEFAULT NULL,
  `approved_by` int(11) DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Stand-in structure for view `places_with_location`
-- (See below for the actual view)
--
CREATE TABLE `places_with_location` (
`id` int(11)
,`name` varchar(255)
,`slug` varchar(255)
,`short_description` text
,`full_description` longtext
,`category_id` int(11)
,`city_id` int(11)
,`state_id` int(11)
,`country_id` int(11)
,`address` text
,`latitude` decimal(10,8)
,`longitude` decimal(11,8)
,`altitude_meters` int(11)
,`phone` varchar(20)
,`email` varchar(100)
,`website` varchar(255)
,`opening_hours` longtext
,`best_time_to_visit` varchar(100)
,`estimated_duration` varchar(50)
,`difficulty_level` enum('Easy','Moderate','Challenging','Expert')
,`entry_fee` decimal(10,2)
,`currency_code` char(3)
,`is_free` tinyint(1)
,`average_rating` decimal(3,2)
,`total_reviews` int(11)
,`popularity_score` int(11)
,`view_count` int(11)
,`has_parking` tinyint(1)
,`has_restrooms` tinyint(1)
,`has_restaurant` tinyint(1)
,`has_gift_shop` tinyint(1)
,`is_wheelchair_accessible` tinyint(1)
,`allows_pets` tinyint(1)
,`has_wifi` tinyint(1)
,`has_guided_tours` tinyint(1)
,`status` enum('Draft','Published','Archived')
,`featured` tinyint(1)
,`verified` tinyint(1)
,`created_by` int(11)
,`approved_by` int(11)
,`approved_at` timestamp
,`created_at` timestamp
,`updated_at` timestamp
,`city_name` varchar(100)
,`state_name` varchar(100)
,`country_name` varchar(100)
,`country_code` char(2)
,`category_name` varchar(100)
);

-- --------------------------------------------------------

--
-- Table structure for table `place_categories`
--

CREATE TABLE `place_categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `place_categories`
--

INSERT INTO `place_categories` (`id`, `name`, `slug`, `description`, `icon`, `parent_id`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Historical Sites', 'historical-sites', 'Ancient monuments, ruins, and historical landmarks', 'history', NULL, 0, 1, '2025-08-27 09:27:08', '2025-08-27 09:27:08'),
(2, 'Natural Attractions', 'natural-attractions', 'Parks, mountains, beaches, and natural wonders', 'nature', NULL, 0, 1, '2025-08-27 09:27:08', '2025-08-27 09:27:08'),
(3, 'Museums', 'museums', 'Art galleries, science centers, and cultural institutions', 'museum', NULL, 0, 1, '2025-08-27 09:27:08', '2025-08-27 09:27:08'),
(4, 'Religious Sites', 'religious-sites', 'Temples, churches, mosques, and spiritual places', 'worship', NULL, 0, 1, '2025-08-27 09:27:08', '2025-08-27 09:27:08'),
(5, 'Entertainment', 'entertainment', 'Theme parks, theaters, and recreational facilities', 'entertainment', NULL, 0, 1, '2025-08-27 09:27:08', '2025-08-27 09:27:08'),
(6, 'Adventure Sports', 'adventure-sports', 'Hiking, climbing, water sports, and outdoor activities', 'adventure', NULL, 0, 1, '2025-08-27 09:27:08', '2025-08-27 09:27:08'),
(7, 'Shopping', 'shopping', 'Markets, malls, and shopping districts', 'shopping', NULL, 0, 1, '2025-08-27 09:27:08', '2025-08-27 09:27:08'),
(8, 'Food & Dining', 'food-dining', 'Restaurants, cafes, and local food experiences', 'dining', NULL, 0, 1, '2025-08-27 09:27:08', '2025-08-27 09:27:08'),
(9, 'Architecture', 'architecture', 'Notable buildings and architectural marvels', 'building', NULL, 0, 1, '2025-08-27 09:27:08', '2025-08-27 09:27:08'),
(10, 'Wildlife', 'wildlife', 'Zoos, safaris, and wildlife reserves', 'wildlife', NULL, 0, 1, '2025-08-27 09:27:08', '2025-08-27 09:27:08');

-- --------------------------------------------------------

--
-- Table structure for table `place_events`
--

CREATE TABLE `place_events` (
  `id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `event_type` varchar(50) DEFAULT NULL,
  `start_date` date NOT NULL,
  `end_date` date DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `ticket_price` decimal(10,2) DEFAULT NULL,
  `currency_code` char(3) DEFAULT 'USD',
  `contact_info` text DEFAULT NULL,
  `is_recurring` tinyint(1) DEFAULT 0,
  `recurrence_pattern` varchar(100) DEFAULT NULL,
  `status` enum('Upcoming','Ongoing','Completed','Cancelled') DEFAULT 'Upcoming',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `place_images`
--

CREATE TABLE `place_images` (
  `id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `filename` varchar(255) NOT NULL,
  `original_filename` varchar(255) DEFAULT NULL,
  `alt_text` varchar(255) DEFAULT NULL,
  `caption` text DEFAULT NULL,
  `image_type` enum('Main','Gallery','Thumbnail','Map') DEFAULT 'Gallery',
  `file_size` int(11) DEFAULT NULL,
  `width` int(11) DEFAULT NULL,
  `height` int(11) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  `is_primary` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `place_nearby`
--

CREATE TABLE `place_nearby` (
  `id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `nearby_place_id` int(11) NOT NULL,
  `distance_km` decimal(6,2) DEFAULT NULL,
  `travel_time_minutes` int(11) DEFAULT NULL,
  `transportation_method` varchar(50) DEFAULT NULL
) ;

-- --------------------------------------------------------

--
-- Table structure for table `place_reviews`
--

CREATE TABLE `place_reviews` (
  `id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `user_name` varchar(100) DEFAULT NULL,
  `user_email` varchar(100) DEFAULT NULL,
  `rating` tinyint(4) NOT NULL CHECK (`rating` >= 1 and `rating` <= 5),
  `title` varchar(200) DEFAULT NULL,
  `review_text` text DEFAULT NULL,
  `visit_date` date DEFAULT NULL,
  `helpful_votes` int(11) DEFAULT 0,
  `status` enum('Pending','Approved','Rejected') DEFAULT 'Pending',
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Triggers `place_reviews`
--
DELIMITER $$
CREATE TRIGGER `update_place_rating_after_review` AFTER UPDATE ON `place_reviews` FOR EACH ROW BEGIN
    IF NEW.status != OLD.status OR NEW.rating != OLD.rating THEN
        CALL UpdatePlaceRating(NEW.place_id);
    END IF;
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `update_place_rating_after_review_insert` AFTER INSERT ON `place_reviews` FOR EACH ROW BEGIN
    CALL UpdatePlaceRating(NEW.place_id);
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `place_seo`
--

CREATE TABLE `place_seo` (
  `place_id` int(11) NOT NULL,
  `meta_title` varchar(255) DEFAULT NULL,
  `meta_description` varchar(500) DEFAULT NULL,
  `meta_keywords` varchar(500) DEFAULT NULL,
  `og_title` varchar(255) DEFAULT NULL,
  `og_description` varchar(500) DEFAULT NULL,
  `og_image` varchar(255) DEFAULT NULL,
  `canonical_url` varchar(255) DEFAULT NULL,
  `schema_markup` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`schema_markup`)),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `place_tags`
--

CREATE TABLE `place_tags` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `slug` varchar(50) NOT NULL,
  `color` varchar(7) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `place_tags`
--

INSERT INTO `place_tags` (`id`, `name`, `slug`, `color`, `created_at`) VALUES
(1, 'Family Friendly', 'family-friendly', '#4CAF50', '2025-08-27 09:27:08'),
(2, 'Budget Friendly', 'budget-friendly', '#2196F3', '2025-08-27 09:27:08'),
(3, 'Photography', 'photography', '#FF9800', '2025-08-27 09:27:08'),
(4, 'Romantic', 'romantic', '#E91E63', '2025-08-27 09:27:08'),
(5, 'Adventure', 'adventure', '#FF5722', '2025-08-27 09:27:08'),
(6, 'Cultural', 'cultural', '#9C27B0', '2025-08-27 09:27:08'),
(7, 'Relaxing', 'relaxing', '#00BCD4', '2025-08-27 09:27:08'),
(8, 'Educational', 'educational', '#3F51B5', '2025-08-27 09:27:08'),
(9, 'Nightlife', 'nightlife', '#FFC107', '2025-08-27 09:27:08'),
(10, 'Local Experience', 'local-experience', '#795548', '2025-08-27 09:27:08');

-- --------------------------------------------------------

--
-- Table structure for table `place_tag_relations`
--

CREATE TABLE `place_tag_relations` (
  `place_id` int(11) NOT NULL,
  `tag_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `place_tips`
--

CREATE TABLE `place_tips` (
  `id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `tip_type` enum('General','Transportation','Photography','Safety','Budget','Local Culture') DEFAULT 'General',
  `title` varchar(200) DEFAULT NULL,
  `content` text NOT NULL,
  `author` varchar(100) DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT 0,
  `helpful_votes` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `place_weather`
--

CREATE TABLE `place_weather` (
  `id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `month` tinyint(4) NOT NULL CHECK (`month` >= 1 and `month` <= 12),
  `avg_temp_high` decimal(4,1) DEFAULT NULL,
  `avg_temp_low` decimal(4,1) DEFAULT NULL,
  `avg_precipitation` decimal(5,2) DEFAULT NULL,
  `avg_humidity` tinyint(4) DEFAULT NULL,
  `description` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `states`
--

CREATE TABLE `states` (
  `id` int(11) NOT NULL,
  `country_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(10) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Structure for view `places_with_location`
--
DROP TABLE IF EXISTS `places_with_location`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `places_with_location`  AS SELECT `p`.`id` AS `id`, `p`.`name` AS `name`, `p`.`slug` AS `slug`, `p`.`short_description` AS `short_description`, `p`.`full_description` AS `full_description`, `p`.`category_id` AS `category_id`, `p`.`city_id` AS `city_id`, `p`.`state_id` AS `state_id`, `p`.`country_id` AS `country_id`, `p`.`address` AS `address`, `p`.`latitude` AS `latitude`, `p`.`longitude` AS `longitude`, `p`.`altitude_meters` AS `altitude_meters`, `p`.`phone` AS `phone`, `p`.`email` AS `email`, `p`.`website` AS `website`, `p`.`opening_hours` AS `opening_hours`, `p`.`best_time_to_visit` AS `best_time_to_visit`, `p`.`estimated_duration` AS `estimated_duration`, `p`.`difficulty_level` AS `difficulty_level`, `p`.`entry_fee` AS `entry_fee`, `p`.`currency_code` AS `currency_code`, `p`.`is_free` AS `is_free`, `p`.`average_rating` AS `average_rating`, `p`.`total_reviews` AS `total_reviews`, `p`.`popularity_score` AS `popularity_score`, `p`.`view_count` AS `view_count`, `p`.`has_parking` AS `has_parking`, `p`.`has_restrooms` AS `has_restrooms`, `p`.`has_restaurant` AS `has_restaurant`, `p`.`has_gift_shop` AS `has_gift_shop`, `p`.`is_wheelchair_accessible` AS `is_wheelchair_accessible`, `p`.`allows_pets` AS `allows_pets`, `p`.`has_wifi` AS `has_wifi`, `p`.`has_guided_tours` AS `has_guided_tours`, `p`.`status` AS `status`, `p`.`featured` AS `featured`, `p`.`verified` AS `verified`, `p`.`created_by` AS `created_by`, `p`.`approved_by` AS `approved_by`, `p`.`approved_at` AS `approved_at`, `p`.`created_at` AS `created_at`, `p`.`updated_at` AS `updated_at`, `c`.`name` AS `city_name`, `s`.`name` AS `state_name`, `co`.`name` AS `country_name`, `co`.`iso_code` AS `country_code`, `pc`.`name` AS `category_name` FROM ((((`places` `p` left join `cities` `c` on(`p`.`city_id` = `c`.`id`)) left join `states` `s` on(`p`.`state_id` = `s`.`id`)) left join `countries` `co` on(`p`.`country_id` = `co`.`id`)) left join `place_categories` `pc` on(`p`.`category_id` = `pc`.`id`)) ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `cities`
--
ALTER TABLE `cities`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_state_id` (`state_id`),
  ADD KEY `idx_country_id` (`country_id`),
  ADD KEY `idx_coordinates` (`latitude`,`longitude`),
  ADD KEY `idx_name` (`name`);

--
-- Indexes for table `countries`
--
ALTER TABLE `countries`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `iso_code` (`iso_code`),
  ADD UNIQUE KEY `iso3_code` (`iso3_code`),
  ADD KEY `idx_continent` (`continent`),
  ADD KEY `idx_iso_code` (`iso_code`);

--
-- Indexes for table `places`
--
ALTER TABLE `places`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `state_id` (`state_id`),
  ADD KEY `country_id` (`country_id`),
  ADD KEY `idx_slug` (`slug`),
  ADD KEY `idx_category_id` (`category_id`),
  ADD KEY `idx_location` (`city_id`,`state_id`,`country_id`),
  ADD KEY `idx_coordinates` (`latitude`,`longitude`),
  ADD KEY `idx_status_featured` (`status`,`featured`),
  ADD KEY `idx_rating` (`average_rating`),
  ADD KEY `idx_popularity` (`popularity_score`),
  ADD KEY `idx_places_search` (`name`,`status`,`country_id`),
  ADD KEY `idx_places_location_rating` (`latitude`,`longitude`,`average_rating`);
ALTER TABLE `places` ADD FULLTEXT KEY `idx_search` (`name`,`short_description`,`full_description`);

--
-- Indexes for table `place_categories`
--
ALTER TABLE `place_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_parent_id` (`parent_id`),
  ADD KEY `idx_slug` (`slug`),
  ADD KEY `idx_active_sort` (`is_active`,`sort_order`);

--
-- Indexes for table `place_events`
--
ALTER TABLE `place_events`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_place_id` (`place_id`),
  ADD KEY `idx_dates` (`start_date`,`end_date`),
  ADD KEY `idx_status` (`status`);

--
-- Indexes for table `place_images`
--
ALTER TABLE `place_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_place_id` (`place_id`),
  ADD KEY `idx_type_sort` (`image_type`,`sort_order`),
  ADD KEY `idx_primary` (`is_primary`);

--
-- Indexes for table `place_nearby`
--
ALTER TABLE `place_nearby`
  ADD PRIMARY KEY (`id`),
  ADD KEY `nearby_place_id` (`nearby_place_id`),
  ADD KEY `idx_place_id` (`place_id`),
  ADD KEY `idx_distance` (`distance_km`);

--
-- Indexes for table `place_reviews`
--
ALTER TABLE `place_reviews`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_place_id` (`place_id`),
  ADD KEY `idx_rating` (`rating`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_created_at` (`created_at`),
  ADD KEY `idx_reviews_place_status` (`place_id`,`status`,`created_at`);

--
-- Indexes for table `place_seo`
--
ALTER TABLE `place_seo`
  ADD PRIMARY KEY (`place_id`);

--
-- Indexes for table `place_tags`
--
ALTER TABLE `place_tags`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_slug` (`slug`);

--
-- Indexes for table `place_tag_relations`
--
ALTER TABLE `place_tag_relations`
  ADD PRIMARY KEY (`place_id`,`tag_id`),
  ADD KEY `tag_id` (`tag_id`);

--
-- Indexes for table `place_tips`
--
ALTER TABLE `place_tips`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_place_id` (`place_id`),
  ADD KEY `idx_type` (`tip_type`),
  ADD KEY `idx_helpful` (`helpful_votes`);

--
-- Indexes for table `place_weather`
--
ALTER TABLE `place_weather`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_place_month` (`place_id`,`month`);

--
-- Indexes for table `states`
--
ALTER TABLE `states`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_state_country` (`name`,`country_id`),
  ADD KEY `idx_country_id` (`country_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `cities`
--
ALTER TABLE `cities`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `countries`
--
ALTER TABLE `countries`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `places`
--
ALTER TABLE `places`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `place_categories`
--
ALTER TABLE `place_categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `place_events`
--
ALTER TABLE `place_events`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `place_images`
--
ALTER TABLE `place_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `place_nearby`
--
ALTER TABLE `place_nearby`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `place_reviews`
--
ALTER TABLE `place_reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `place_tags`
--
ALTER TABLE `place_tags`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `place_tips`
--
ALTER TABLE `place_tips`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `place_weather`
--
ALTER TABLE `place_weather`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `states`
--
ALTER TABLE `states`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `cities`
--
ALTER TABLE `cities`
  ADD CONSTRAINT `cities_ibfk_1` FOREIGN KEY (`state_id`) REFERENCES `states` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `cities_ibfk_2` FOREIGN KEY (`country_id`) REFERENCES `countries` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `places`
--
ALTER TABLE `places`
  ADD CONSTRAINT `places_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `place_categories` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `places_ibfk_2` FOREIGN KEY (`city_id`) REFERENCES `cities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `places_ibfk_3` FOREIGN KEY (`state_id`) REFERENCES `states` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `places_ibfk_4` FOREIGN KEY (`country_id`) REFERENCES `countries` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_categories`
--
ALTER TABLE `place_categories`
  ADD CONSTRAINT `place_categories_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `place_categories` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `place_events`
--
ALTER TABLE `place_events`
  ADD CONSTRAINT `place_events_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_images`
--
ALTER TABLE `place_images`
  ADD CONSTRAINT `place_images_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_nearby`
--
ALTER TABLE `place_nearby`
  ADD CONSTRAINT `place_nearby_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `place_nearby_ibfk_2` FOREIGN KEY (`nearby_place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_reviews`
--
ALTER TABLE `place_reviews`
  ADD CONSTRAINT `place_reviews_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_seo`
--
ALTER TABLE `place_seo`
  ADD CONSTRAINT `place_seo_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_tag_relations`
--
ALTER TABLE `place_tag_relations`
  ADD CONSTRAINT `place_tag_relations_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `place_tag_relations_ibfk_2` FOREIGN KEY (`tag_id`) REFERENCES `place_tags` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_tips`
--
ALTER TABLE `place_tips`
  ADD CONSTRAINT `place_tips_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_weather`
--
ALTER TABLE `place_weather`
  ADD CONSTRAINT `place_weather_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `states`
--
ALTER TABLE `states`
  ADD CONSTRAINT `states_ibfk_1` FOREIGN KEY (`country_id`) REFERENCES `countries` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

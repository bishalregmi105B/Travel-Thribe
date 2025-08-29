-- Tourism Site Database Schema
-- MySQL 8.0+ Compatible

-- Enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Create database
CREATE DATABASE IF NOT EXISTS tourism_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tourism_db;

-- Countries table
CREATE TABLE countries (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    iso_code CHAR(2) NOT NULL UNIQUE,
    iso3_code CHAR(3) NOT NULL UNIQUE,
    continent VARCHAR(50) NOT NULL,
    currency_code CHAR(3),
    phone_code VARCHAR(10),
    timezone_offset VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_continent (continent),
    INDEX idx_iso_code (iso_code)
);

-- States/Provinces table
CREATE TABLE states (
    id INT PRIMARY KEY AUTO_INCREMENT,
    country_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE CASCADE,
    INDEX idx_country_id (country_id),
    UNIQUE KEY unique_state_country (name, country_id)
);

-- Cities table
CREATE TABLE cities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    state_id INT,
    country_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    population INT,
    elevation_meters INT,
    timezone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE SET NULL,
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE CASCADE,
    INDEX idx_state_id (state_id),
    INDEX idx_country_id (country_id),
    INDEX idx_coordinates (latitude, longitude),
    INDEX idx_name (name)
);

-- Place categories
CREATE TABLE place_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    parent_id INT,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES place_categories(id) ON DELETE SET NULL,
    INDEX idx_parent_id (parent_id),
    INDEX idx_slug (slug),
    INDEX idx_active_sort (is_active, sort_order)
);

-- Main places table
CREATE TABLE places (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    short_description TEXT,
    full_description LONGTEXT,
    category_id INT,
    city_id INT,
    state_id INT,
    country_id INT NOT NULL,
    
    -- Location details
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    altitude_meters INT,
    
    -- Contact information
    phone VARCHAR(20),
    email VARCHAR(100),
    website VARCHAR(255),
    
    -- Operational details
    opening_hours JSON,
    best_time_to_visit VARCHAR(100),
    estimated_duration VARCHAR(50), -- e.g., "2-3 hours", "Half day"
    difficulty_level ENUM('Easy', 'Moderate', 'Challenging', 'Expert') DEFAULT 'Easy',
    
    -- Pricing
    entry_fee DECIMAL(10, 2),
    currency_code CHAR(3) DEFAULT 'USD',
    is_free BOOLEAN DEFAULT FALSE,
    
    -- Ratings and popularity
    average_rating DECIMAL(3, 2) DEFAULT 0,
    total_reviews INT DEFAULT 0,
    popularity_score INT DEFAULT 0,
    view_count INT DEFAULT 0,
    
    -- Features and amenities
    has_parking BOOLEAN DEFAULT FALSE,
    has_restrooms BOOLEAN DEFAULT FALSE,
    has_restaurant BOOLEAN DEFAULT FALSE,
    has_gift_shop BOOLEAN DEFAULT FALSE,
    is_wheelchair_accessible BOOLEAN DEFAULT FALSE,
    allows_pets BOOLEAN DEFAULT FALSE,
    has_wifi BOOLEAN DEFAULT FALSE,
    has_guided_tours BOOLEAN DEFAULT FALSE,
    
    -- Status and metadata
    status ENUM('Draft', 'Published', 'Archived') DEFAULT 'Draft',
    featured BOOLEAN DEFAULT FALSE,
    verified BOOLEAN DEFAULT FALSE,
    created_by INT,
    approved_by INT,
    approved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (category_id) REFERENCES place_categories(id) ON DELETE SET NULL,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE SET NULL,
    FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE SET NULL,
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE CASCADE,
    
    INDEX idx_slug (slug),
    INDEX idx_category_id (category_id),
    INDEX idx_location (city_id, state_id, country_id),
    INDEX idx_coordinates (latitude, longitude),
    INDEX idx_status_featured (status, featured),
    INDEX idx_rating (average_rating),
    INDEX idx_popularity (popularity_score),
    FULLTEXT idx_search (name, short_description, full_description)
);

-- Place images
CREATE TABLE place_images (
    id INT PRIMARY KEY AUTO_INCREMENT,
    place_id INT NOT NULL,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255),
    alt_text VARCHAR(255),
    caption TEXT,
    image_type ENUM('Main', 'Gallery', 'Thumbnail', 'Map') DEFAULT 'Gallery',
    file_size INT,
    width INT,
    height INT,
    sort_order INT DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE,
    INDEX idx_place_id (place_id),
    INDEX idx_type_sort (image_type, sort_order),
    INDEX idx_primary (is_primary)
);

-- Place tags for additional categorization
CREATE TABLE place_tags (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    slug VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(7), -- Hex color code
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_slug (slug)
);

-- Many-to-many relationship between places and tags
CREATE TABLE place_tag_relations (
    place_id INT NOT NULL,
    tag_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (place_id, tag_id),
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES place_tags(id) ON DELETE CASCADE
);

-- Reviews and ratings
CREATE TABLE place_reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    place_id INT NOT NULL,
    user_name VARCHAR(100),
    user_email VARCHAR(100),
    rating TINYINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(200),
    review_text TEXT,
    visit_date DATE,
    helpful_votes INT DEFAULT 0,
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE,
    INDEX idx_place_id (place_id),
    INDEX idx_rating (rating),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Weather data for places
CREATE TABLE place_weather (
    id INT PRIMARY KEY AUTO_INCREMENT,
    place_id INT NOT NULL,
    month TINYINT NOT NULL CHECK (month >= 1 AND month <= 12),
    avg_temp_high DECIMAL(4, 1),
    avg_temp_low DECIMAL(4, 1),
    avg_precipitation DECIMAL(5, 2), -- in mm
    avg_humidity TINYINT, -- percentage
    description VARCHAR(200),
    
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE,

    INDEX idx_place_month (place_id, month)
);

-- Nearby places/attractions
CREATE TABLE place_nearby (
    id INT PRIMARY KEY AUTO_INCREMENT,
    place_id INT NOT NULL,
    nearby_place_id INT NOT NULL,
    distance_km DECIMAL(6, 2),
    travel_time_minutes INT,
    transportation_method VARCHAR(50), -- Walking, Driving, Public Transport
    
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE,
    FOREIGN KEY (nearby_place_id) REFERENCES places(id) ON DELETE CASCADE,
    INDEX idx_place_id (place_id),
    INDEX idx_distance (distance_km),
    CHECK (place_id != nearby_place_id)
);

-- Events at places
CREATE TABLE place_events (
    id INT PRIMARY KEY AUTO_INCREMENT,
    place_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    event_type VARCHAR(50), -- Festival, Concert, Exhibition, etc.
    start_date DATE NOT NULL,
    end_date DATE,
    start_time TIME,
    end_time TIME,
    ticket_price DECIMAL(10, 2),
    currency_code CHAR(3) DEFAULT 'USD',
    contact_info TEXT,
    is_recurring BOOLEAN DEFAULT FALSE,
    recurrence_pattern VARCHAR(100), -- Weekly, Monthly, Yearly, etc.
    status ENUM('Upcoming', 'Ongoing', 'Completed', 'Cancelled') DEFAULT 'Upcoming',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE,
    INDEX idx_place_id (place_id),
    INDEX idx_dates (start_date, end_date),
    INDEX idx_status (status)
);

-- Tips and recommendations for places
CREATE TABLE place_tips (
    id INT PRIMARY KEY AUTO_INCREMENT,
    place_id INT NOT NULL,
    tip_type ENUM('General', 'Transportation', 'Photography', 'Safety', 'Budget', 'Local Culture') DEFAULT 'General',
    title VARCHAR(200),
    content TEXT NOT NULL,
    author VARCHAR(100),
    is_verified BOOLEAN DEFAULT FALSE,
    helpful_votes INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE,
    INDEX idx_place_id (place_id),
    INDEX idx_type (tip_type),
    INDEX idx_helpful (helpful_votes DESC)
);

-- SEO and metadata
CREATE TABLE place_seo (
    place_id INT PRIMARY KEY,
    meta_title VARCHAR(255),
    meta_description VARCHAR(500),
    meta_keywords VARCHAR(500),
    og_title VARCHAR(255),
    og_description VARCHAR(500),
    og_image VARCHAR(255),
    canonical_url VARCHAR(255),
    schema_markup JSON,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE
);

-- Create some indexes for better performance
CREATE INDEX idx_places_search ON places(name, status, country_id);
CREATE INDEX idx_places_location_rating ON places(latitude, longitude, average_rating);
CREATE INDEX idx_reviews_place_status ON place_reviews(place_id, status, created_at);

-- Insert some sample data for place categories
INSERT INTO place_categories (name, slug, description, icon) VALUES
('Historical Sites', 'historical-sites', 'Ancient monuments, ruins, and historical landmarks', 'history'),
('Natural Attractions', 'natural-attractions', 'Parks, mountains, beaches, and natural wonders', 'nature'),
('Museums', 'museums', 'Art galleries, science centers, and cultural institutions', 'museum'),
('Religious Sites', 'religious-sites', 'Temples, churches, mosques, and spiritual places', 'worship'),
('Entertainment', 'entertainment', 'Theme parks, theaters, and recreational facilities', 'entertainment'),
('Adventure Sports', 'adventure-sports', 'Hiking, climbing, water sports, and outdoor activities', 'adventure'),
('Shopping', 'shopping', 'Markets, malls, and shopping districts', 'shopping'),
('Food & Dining', 'food-dining', 'Restaurants, cafes, and local food experiences', 'dining'),
('Architecture', 'architecture', 'Notable buildings and architectural marvels', 'building'),
('Wildlife', 'wildlife', 'Zoos, safaris, and wildlife reserves', 'wildlife');

-- Insert sample place tags
INSERT INTO place_tags (name, slug, color) VALUES
('Family Friendly', 'family-friendly', '#4CAF50'),
('Budget Friendly', 'budget-friendly', '#2196F3'),
('Photography', 'photography', '#FF9800'),
('Romantic', 'romantic', '#E91E63'),
('Adventure', 'adventure', '#FF5722'),
('Cultural', 'cultural', '#9C27B0'),
('Relaxing', 'relaxing', '#00BCD4'),
('Educational', 'educational', '#3F51B5'),
('Nightlife', 'nightlife', '#FFC107'),
('Local Experience', 'local-experience', '#795548');

-- Create a view for easy place querying with location details
CREATE VIEW places_with_location AS
SELECT 
    p.*,
    c.name as city_name,
    s.name as state_name,
    co.name as country_name,
    co.iso_code as country_code,
    pc.name as category_name
FROM places p
LEFT JOIN cities c ON p.city_id = c.id
LEFT JOIN states s ON p.state_id = s.id
LEFT JOIN countries co ON p.country_id = co.id
LEFT JOIN place_categories pc ON p.category_id = pc.id;

-- Create a procedure to update place ratings
DELIMITER //
CREATE PROCEDURE UpdatePlaceRating(IN place_id_param INT)
BEGIN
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
END //
DELIMITER ;

-- Create trigger to update place ratings when a review is added/updated
DELIMITER //
CREATE TRIGGER update_place_rating_after_review
AFTER UPDATE ON place_reviews
FOR EACH ROW
BEGIN
    IF NEW.status != OLD.status OR NEW.rating != OLD.rating THEN
        CALL UpdatePlaceRating(NEW.place_id);
    END IF;
END //

CREATE TRIGGER update_place_rating_after_review_insert
AFTER INSERT ON place_reviews
FOR EACH ROW
BEGIN
    CALL UpdatePlaceRating(NEW.place_id);
END //
DELIMITER ;
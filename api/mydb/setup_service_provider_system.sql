-- ==================================================================
-- Complete Service Provider System Setup for Nepal Smart Cities
-- ==================================================================
-- This script creates all tables and populates them with demo data
-- Run this after your main nepal_tourism.sql schema is already created

-- Use the tourism database
USE tourism_db;

-- ==================================================================
-- 1. CREATE TABLES
-- ==================================================================

-- Service Providers Table (Main business registration)
CREATE TABLE IF NOT EXISTS service_providers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    business_name VARCHAR(255) NOT NULL,
    owner_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    business_type ENUM('Accommodation', 'Local Service', 'Guide Service', 'Restaurant', 'Transportation', 'Equipment Rental') NOT NULL,
    license_number VARCHAR(100),
    description TEXT,
    address TEXT,
    city_id INT,
    state_id INT,
    country_id INT DEFAULT 1,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    website VARCHAR(255),
    social_media JSON,
    verification_status ENUM('Pending', 'Verified', 'Rejected') DEFAULT 'Pending',
    is_active BOOLEAN DEFAULT TRUE,
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    total_bookings INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE SET NULL,
    FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE SET NULL,
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE SET NULL,
    
    INDEX idx_business_type (business_type),
    INDEX idx_verification_status (verification_status),
    INDEX idx_location (city_id, state_id),
    INDEX idx_rating (average_rating)
);

-- Accommodations Table
CREATE TABLE IF NOT EXISTS accommodations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    provider_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    accommodation_type ENUM('Hotel', 'Guesthouse', 'Lodge', 'Resort', 'Homestay', 'Hostel', 'Camping') NOT NULL,
    description TEXT,
    short_description VARCHAR(500),
    address TEXT,
    city_id INT,
    state_id INT,
    country_id INT DEFAULT 1,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    price_per_night DECIMAL(10, 2),
    currency_code VARCHAR(3) DEFAULT 'NPR',
    price_range ENUM('Budget', 'Mid-range', 'Luxury') DEFAULT 'Mid-range',
    total_rooms INT,
    max_guests INT,
    amenities JSON,
    has_wifi BOOLEAN DEFAULT FALSE,
    has_parking BOOLEAN DEFAULT FALSE,
    has_restaurant BOOLEAN DEFAULT FALSE,
    has_room_service BOOLEAN DEFAULT FALSE,
    has_laundry BOOLEAN DEFAULT FALSE,
    has_ac BOOLEAN DEFAULT FALSE,
    has_hot_water BOOLEAN DEFAULT FALSE,
    pet_friendly BOOLEAN DEFAULT FALSE,
    has_generator BOOLEAN DEFAULT FALSE,
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    total_bookings INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    verification_status ENUM('Pending', 'Verified', 'Rejected') DEFAULT 'Pending',
    phone VARCHAR(20),
    email VARCHAR(100),
    website VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (provider_id) REFERENCES service_providers(id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE SET NULL,
    FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE SET NULL,
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE SET NULL,
    
    INDEX idx_accommodation_type (accommodation_type),
    INDEX idx_price_range (price_range),
    INDEX idx_location (city_id, state_id),
    INDEX idx_rating (average_rating),
    INDEX idx_verification (verification_status, is_active)
);

-- Accommodation-Place Connections Table
CREATE TABLE IF NOT EXISTS accommodation_place_connections (
    id INT PRIMARY KEY AUTO_INCREMENT,
    accommodation_id INT NOT NULL,
    place_id INT NOT NULL,
    distance_km DECIMAL(6, 2),
    travel_time_minutes INT,
    transportation_method VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (accommodation_id) REFERENCES accommodations(id) ON DELETE CASCADE,
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_accommodation_place (accommodation_id, place_id),
    INDEX idx_place_distance (place_id, distance_km)
);

-- Local Services Table
CREATE TABLE IF NOT EXISTS local_services (
    id INT PRIMARY KEY AUTO_INCREMENT,
    provider_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    service_type ENUM('Tour Package', 'Transportation', 'Equipment Rental', 'Food Service', 'Shopping', 'Photography', 'Cultural Experience', 'Adventure Activity') NOT NULL,
    category VARCHAR(100),
    description TEXT,
    short_description VARCHAR(500),
    base_price DECIMAL(10, 2),
    currency_code VARCHAR(3) DEFAULT 'NPR',
    pricing_type ENUM('Per Person', 'Per Group', 'Per Day', 'Per Hour', 'Fixed') DEFAULT 'Per Person',
    price_range ENUM('Budget', 'Mid-range', 'Premium') DEFAULT 'Mid-range',
    duration_hours INT,
    max_capacity INT,
    min_advance_booking INT DEFAULT 24,
    cancellation_policy TEXT,
    service_area JSON,
    pickup_available BOOLEAN DEFAULT FALSE,
    pickup_locations JSON,
    inclusions JSON,
    exclusions JSON,
    requirements JSON,
    equipment_type VARCHAR(100),
    equipment_condition ENUM('New', 'Excellent', 'Good', 'Fair') DEFAULT 'Good',
    brand VARCHAR(100),
    available_days JSON,
    seasonal_availability JSON,
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    total_bookings INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    verification_status ENUM('Pending', 'Verified', 'Rejected') DEFAULT 'Pending',
    contact_person VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    whatsapp VARCHAR(20),
    safety_certifications JSON,
    insurance_covered BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (provider_id) REFERENCES service_providers(id) ON DELETE CASCADE,
    
    INDEX idx_service_type (service_type),
    INDEX idx_category (category),
    INDEX idx_price_range (price_range),
    INDEX idx_rating (average_rating),
    INDEX idx_verification (verification_status, is_active)
);

-- Service-Place Connections Table
CREATE TABLE IF NOT EXISTS service_place_connections (
    id INT PRIMARY KEY AUTO_INCREMENT,
    service_id INT NOT NULL,
    place_id INT NOT NULL,
    relevance_score DECIMAL(3, 2) DEFAULT 5.0,
    connection_type ENUM('Direct Service', 'Nearby Service', 'Related Activity', 'Transportation') DEFAULT 'Related Activity',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (service_id) REFERENCES local_services(id) ON DELETE CASCADE,
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_service_place (service_id, place_id),
    INDEX idx_place_relevance (place_id, relevance_score)
);

-- Guide Services Table
CREATE TABLE IF NOT EXISTS guide_services (
    id INT PRIMARY KEY AUTO_INCREMENT,
    provider_id INT NOT NULL,
    guide_name VARCHAR(100) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    guide_type ENUM('Trekking Guide', 'Cultural Guide', 'Wildlife Guide', 'Mountain Guide', 'City Guide', 'Adventure Guide', 'Photography Guide') NOT NULL,
    age INT,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    photo_url VARCHAR(255),
    bio TEXT,
    experience_years INT,
    languages JSON,
    specializations JSON,
    expertise_areas JSON,
    certifications JSON,
    license_number VARCHAR(100),
    first_aid_certified BOOLEAN DEFAULT FALSE,
    daily_rate DECIMAL(8, 2),
    hourly_rate DECIMAL(6, 2),
    currency_code VARCHAR(3) DEFAULT 'NPR',
    pricing_notes TEXT,
    available_days JSON,
    seasonal_availability JSON,
    advance_booking_required INT DEFAULT 24,
    max_group_size INT DEFAULT 10,
    equipment_provided JSON,
    transportation_provided BOOLEAN DEFAULT FALSE,
    accommodation_arranged BOOLEAN DEFAULT FALSE,
    meal_arrangement BOOLEAN DEFAULT FALSE,
    base_location VARCHAR(100),
    service_areas JSON,
    emergency_training BOOLEAN DEFAULT FALSE,
    rescue_experience BOOLEAN DEFAULT FALSE,
    insurance_coverage BOOLEAN DEFAULT FALSE,
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    total_trips INT DEFAULT 0,
    success_rate DECIMAL(5, 2) DEFAULT 100.00,
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    verification_status ENUM('Pending', 'Verified', 'Rejected') DEFAULT 'Pending',
    availability_status ENUM('Available', 'Busy', 'On Trip', 'Unavailable') DEFAULT 'Available',
    phone VARCHAR(20),
    email VARCHAR(100),
    whatsapp VARCHAR(20),
    social_media JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (provider_id) REFERENCES service_providers(id) ON DELETE CASCADE,
    
    INDEX idx_guide_type (guide_type),
    INDEX idx_base_location (base_location),
    INDEX idx_availability (availability_status),
    INDEX idx_rating (average_rating),
    INDEX idx_verification (verification_status, is_active)
);

-- Guide Place Expertise Table
CREATE TABLE IF NOT EXISTS guide_place_expertise (
    id INT PRIMARY KEY AUTO_INCREMENT,
    guide_id INT NOT NULL,
    place_id INT NOT NULL,
    expertise_level ENUM('Beginner', 'Intermediate', 'Expert', 'Master') DEFAULT 'Intermediate',
    times_guided INT DEFAULT 0,
    last_guided DATE,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (guide_id) REFERENCES guide_services(id) ON DELETE CASCADE,
    FOREIGN KEY (place_id) REFERENCES places(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_guide_place (guide_id, place_id),
    INDEX idx_place_expertise (place_id, expertise_level)
);

-- Service Bookings Table
CREATE TABLE IF NOT EXISTS service_bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    booking_number VARCHAR(20) UNIQUE NOT NULL,
    service_type ENUM('Accommodation', 'Local Service', 'Guide Service') NOT NULL,
    service_id INT NOT NULL,
    provider_id INT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    customer_email VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20),
    customer_country VARCHAR(100),
    group_size INT DEFAULT 1,
    special_requests TEXT,
    check_in_date DATE NOT NULL,
    check_out_date DATE,
    booking_duration_days INT DEFAULT 1,
    base_price DECIMAL(10, 2) NOT NULL,
    additional_charges DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    currency_code VARCHAR(3) DEFAULT 'NPR',
    payment_status ENUM('Pending', 'Partial', 'Paid', 'Refunded', 'Failed') DEFAULT 'Pending',
    payment_method VARCHAR(50),
    advance_paid DECIMAL(10, 2) DEFAULT 0.00,
    balance_due DECIMAL(10, 2) DEFAULT 0.00,
    payment_reference VARCHAR(100),
    booking_status ENUM('Confirmed', 'Pending', 'Cancelled', 'Completed', 'No Show') DEFAULT 'Pending',
    confirmation_code VARCHAR(20),
    customer_notes TEXT,
    provider_notes TEXT,
    internal_notes TEXT,
    booking_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    confirmed_at DATETIME,
    cancelled_at DATETIME,
    completed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (provider_id) REFERENCES service_providers(id) ON DELETE CASCADE,
    
    INDEX idx_booking_number (booking_number),
    INDEX idx_service_type (service_type, service_id),
    INDEX idx_provider_status (provider_id, booking_status),
    INDEX idx_customer_email (customer_email),
    INDEX idx_booking_dates (check_in_date, check_out_date),
    INDEX idx_payment_status (payment_status)
);

-- ==================================================================
-- 2. POPULATED WITH DEMO DATA (Run service_provider_demo_data.sql)
-- ==================================================================

-- Success message
SELECT 'Service Provider System tables created successfully! Now run the demo data script.' AS Status;

-- ==================================================================
-- Service Provider System Schema for Nepal Smart Cities Tourism
-- ==================================================================

-- 1. Service Providers Table (Main business registration)
CREATE TABLE service_providers (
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

-- 2. Accommodations Table
CREATE TABLE accommodations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    provider_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    accommodation_type ENUM('Hotel', 'Guesthouse', 'Lodge', 'Resort', 'Homestay', 'Hostel', 'Camping') NOT NULL,
    description TEXT,
    short_description VARCHAR(500),
    
    -- Location details
    address TEXT,
    city_id INT,
    state_id INT,
    country_id INT DEFAULT 1,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Pricing
    price_per_night DECIMAL(10, 2),
    currency_code VARCHAR(3) DEFAULT 'NPR',
    price_range ENUM('Budget', 'Mid-range', 'Luxury') DEFAULT 'Mid-range',
    
    -- Property details
    total_rooms INT,
    max_guests INT,
    amenities JSON,
    
    -- Facilities (boolean flags)
    has_wifi BOOLEAN DEFAULT FALSE,
    has_parking BOOLEAN DEFAULT FALSE,
    has_restaurant BOOLEAN DEFAULT FALSE,
    has_room_service BOOLEAN DEFAULT FALSE,
    has_laundry BOOLEAN DEFAULT FALSE,
    has_ac BOOLEAN DEFAULT FALSE,
    has_hot_water BOOLEAN DEFAULT FALSE,
    pet_friendly BOOLEAN DEFAULT FALSE,
    has_generator BOOLEAN DEFAULT FALSE,
    
    -- Ratings and status
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    total_bookings INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    verification_status ENUM('Pending', 'Verified', 'Rejected') DEFAULT 'Pending',
    
    -- Contact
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

-- 3. Accommodation-Place Connections Table
CREATE TABLE accommodation_place_connections (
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

-- 4. Local Services Table
CREATE TABLE local_services (
    id INT PRIMARY KEY AUTO_INCREMENT,
    provider_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    service_type ENUM('Tour Package', 'Transportation', 'Equipment Rental', 'Food Service', 'Shopping', 'Photography', 'Cultural Experience', 'Adventure Activity') NOT NULL,
    category VARCHAR(100),
    description TEXT,
    short_description VARCHAR(500),
    
    -- Pricing
    base_price DECIMAL(10, 2),
    currency_code VARCHAR(3) DEFAULT 'NPR',
    pricing_type ENUM('Per Person', 'Per Group', 'Per Day', 'Per Hour', 'Fixed') DEFAULT 'Per Person',
    price_range ENUM('Budget', 'Mid-range', 'Premium') DEFAULT 'Mid-range',
    
    -- Service details
    duration_hours INT,
    max_capacity INT,
    min_advance_booking INT DEFAULT 24,
    cancellation_policy TEXT,
    
    -- Location and availability
    service_area JSON,
    pickup_available BOOLEAN DEFAULT FALSE,
    pickup_locations JSON,
    
    -- Features and inclusions
    inclusions JSON,
    exclusions JSON,
    requirements JSON,
    
    -- Equipment (for rental services)
    equipment_type VARCHAR(100),
    equipment_condition ENUM('New', 'Excellent', 'Good', 'Fair') DEFAULT 'Good',
    brand VARCHAR(100),
    
    -- Availability
    available_days JSON,
    seasonal_availability JSON,
    
    -- Ratings and status
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    total_bookings INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    verification_status ENUM('Pending', 'Verified', 'Rejected') DEFAULT 'Pending',
    
    -- Contact
    contact_person VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    whatsapp VARCHAR(20),
    
    -- Safety and certifications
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

-- 5. Service-Place Connections Table
CREATE TABLE service_place_connections (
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

-- 6. Guide Services Table
CREATE TABLE guide_services (
    id INT PRIMARY KEY AUTO_INCREMENT,
    provider_id INT NOT NULL,
    guide_name VARCHAR(100) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    guide_type ENUM('Trekking Guide', 'Cultural Guide', 'Wildlife Guide', 'Mountain Guide', 'City Guide', 'Adventure Guide', 'Photography Guide') NOT NULL,
    
    -- Personal details
    age INT,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    photo_url VARCHAR(255),
    bio TEXT,
    experience_years INT,
    
    -- Languages and specializations
    languages JSON,
    specializations JSON,
    expertise_areas JSON,
    
    -- Certifications
    certifications JSON,
    license_number VARCHAR(100),
    first_aid_certified BOOLEAN DEFAULT FALSE,
    
    -- Pricing
    daily_rate DECIMAL(8, 2),
    hourly_rate DECIMAL(6, 2),
    currency_code VARCHAR(3) DEFAULT 'NPR',
    pricing_notes TEXT,
    
    -- Availability
    available_days JSON,
    seasonal_availability JSON,
    advance_booking_required INT DEFAULT 24,
    
    -- Service details
    max_group_size INT DEFAULT 10,
    equipment_provided JSON,
    transportation_provided BOOLEAN DEFAULT FALSE,
    accommodation_arranged BOOLEAN DEFAULT FALSE,
    meal_arrangement BOOLEAN DEFAULT FALSE,
    
    -- Location
    base_location VARCHAR(100),
    service_areas JSON,
    
    -- Emergency preparedness
    emergency_training BOOLEAN DEFAULT FALSE,
    rescue_experience BOOLEAN DEFAULT FALSE,
    insurance_coverage BOOLEAN DEFAULT FALSE,
    
    -- Ratings and status
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    total_trips INT DEFAULT 0,
    success_rate DECIMAL(5, 2) DEFAULT 100.00,
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    verification_status ENUM('Pending', 'Verified', 'Rejected') DEFAULT 'Pending',
    availability_status ENUM('Available', 'Busy', 'On Trip', 'Unavailable') DEFAULT 'Available',
    
    -- Contact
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

-- 7. Guide Place Expertise Table
CREATE TABLE guide_place_expertise (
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

-- 8. Service Bookings Table
CREATE TABLE service_bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    booking_number VARCHAR(20) UNIQUE NOT NULL,
    
    -- Service details
    service_type ENUM('Accommodation', 'Local Service', 'Guide Service') NOT NULL,
    service_id INT NOT NULL,
    provider_id INT NOT NULL,
    
    -- Customer details
    customer_name VARCHAR(100) NOT NULL,
    customer_email VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20),
    customer_country VARCHAR(100),
    group_size INT DEFAULT 1,
    special_requests TEXT,
    
    -- Booking dates
    check_in_date DATE NOT NULL,
    check_out_date DATE,
    booking_duration_days INT DEFAULT 1,
    
    -- Pricing
    base_price DECIMAL(10, 2) NOT NULL,
    additional_charges DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    currency_code VARCHAR(3) DEFAULT 'NPR',
    
    -- Payment details
    payment_status ENUM('Pending', 'Partial', 'Paid', 'Refunded', 'Failed') DEFAULT 'Pending',
    payment_method VARCHAR(50),
    advance_paid DECIMAL(10, 2) DEFAULT 0.00,
    balance_due DECIMAL(10, 2) DEFAULT 0.00,
    payment_reference VARCHAR(100),
    
    -- Status tracking
    booking_status ENUM('Confirmed', 'Pending', 'Cancelled', 'Completed', 'No Show') DEFAULT 'Pending',
    confirmation_code VARCHAR(20),
    
    -- Communication
    customer_notes TEXT,
    provider_notes TEXT,
    internal_notes TEXT,
    
    -- Timestamps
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

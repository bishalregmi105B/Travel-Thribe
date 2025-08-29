-- ==================================================================
-- Service Provider System Demo Data for Nepal Smart Cities Tourism
-- ==================================================================

-- Insert Service Providers
INSERT INTO service_providers (business_name, owner_name, email, password_hash, phone, business_type, description, address, city_id, state_id, country_id, latitude, longitude, website, social_media, verification_status, is_active, average_rating, total_reviews, total_bookings) VALUES

-- Accommodation Providers
('Himalayan Grand Hotel', 'Rajesh Sharma', 'rajesh@himalayangrand.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-1-4234567', 'Accommodation', 'Luxury hotel in the heart of Kathmandu with traditional Nepali architecture and modern amenities.', 'Durbar Marg, Kathmandu', 1, 1, 1, 27.7051, 85.3169, 'https://himalayangrand.com', '{"facebook": "https://facebook.com/himalayangrand", "instagram": "@himalayangrand"}', 'Verified', 1, 4.5, 245, 1250),

('Everest View Lodge', 'Pemba Sherpa', 'pemba@everestview.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-38-440234', 'Accommodation', 'Traditional lodge offering spectacular mountain views on the Everest Base Camp trek route.', 'Namche Bazaar, Solukhumbu', 15, 1, 1, 27.8040, 86.7134, 'https://everestviewlodge.com', '{"instagram": "@everestviewlodge", "whatsapp": "+977-9841234567"}', 'Verified', 1, 4.7, 189, 890),

('Pokhara Lake Resort', 'Sita Gurung', 'sita@pokharalake.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-61-234567', 'Accommodation', 'Lakeside resort with beautiful views of Phewa Lake and Annapurna mountains.', 'Lakeside, Pokhara', 2, 2, 1, 28.2090, 83.9595, 'https://pokharalakeresort.com', '{"facebook": "https://facebook.com/pokharalakeresort"}', 'Verified', 1, 4.3, 156, 780),

('Chitwan Safari Camp', 'Ram Bahadur Thapa', 'ram@chitwansafari.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-56-580123', 'Accommodation', 'Eco-friendly safari camp in Chitwan National Park offering wildlife experiences.', 'Sauraha, Chitwan', 8, 3, 1, 27.5794, 84.4983, 'https://chitwansafari.com', '{"facebook": "https://facebook.com/chitwansafari", "instagram": "@chitwansafari"}', 'Verified', 1, 4.4, 203, 650),

('Bhaktapur Heritage Home', 'Krishna Joshi', 'krishna@bhaktapurhome.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-1-6612345', 'Accommodation', 'Traditional Newari house converted into a heritage homestay in ancient Bhaktapur.', 'Durbar Square, Bhaktapur', 3, 1, 1, 27.6712, 85.4278, 'https://bhaktapurhome.com', '{"instagram": "@bhaktapurhome"}', 'Verified', 1, 4.6, 127, 340),

-- Service Providers
('Himalayan Adventures', 'Ang Tshering Sherpa', 'ang@himalayanadv.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-1-4567890', 'Local Service', 'Premier trekking and mountaineering company with 20+ years experience in Nepal Himalayas.', 'Thamel, Kathmandu', 1, 1, 1, 27.7136, 85.3132, 'https://himalayanadventures.com', '{"facebook": "https://facebook.com/himalayanadv", "instagram": "@himalayanadv"}', 'Verified', 1, 4.8, 512, 2150),

('Nepal Cultural Tours', 'Binod Pandey', 'binod@nepalcultural.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-1-5555555', 'Local Service', 'Authentic cultural experiences and heritage tours across Nepal with expert local guides.', 'Patan, Lalitpur', 4, 1, 1, 27.6658, 85.3250, 'https://nepalcultural.com', '{"facebook": "https://facebook.com/nepalcultural"}', 'Verified', 1, 4.5, 298, 1420),

('Adventure Gear Nepal', 'Mingma Sherpa', 'mingma@adventuregear.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-1-4445566', 'Local Service', 'Complete trekking and mountaineering equipment rental with high-quality gear.', 'Thamel, Kathmandu', 1, 1, 1, 27.7144, 85.3129, 'https://adventuregearnp.com', '{"instagram": "@adventuregearnp", "whatsapp": "+977-9876543210"}', 'Verified', 1, 4.6, 187, 890),

('Annapurna Transport', 'Dil Bahadur Gurung', 'dil@annapurnatransport.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-61-987654', 'Local Service', 'Reliable transportation services for trekking, tours and airport transfers in Nepal.', 'New Road, Pokhara', 2, 2, 1, 28.2080, 83.9856, 'https://annapurnatransport.com', '{"facebook": "https://facebook.com/annapurnatransport"}', 'Verified', 1, 4.4, 156, 670),

('Chitwan Jungle Safari', 'Ganga Ram Tharu', 'ganga@chitwanjungle.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-56-580456', 'Local Service', 'Authentic jungle safari experiences with expert Tharu guides in Chitwan National Park.', 'Sauraha, Chitwan', 8, 3, 1, 27.5788, 84.4962, 'https://chitwanjungle.com', '{"facebook": "https://facebook.com/chitwanjungle", "instagram": "@chitwanjungle"}', 'Verified', 1, 4.7, 234, 1120),

-- Guide Service Providers
('Elite Mountain Guides', 'Kami Rita Sherpa', 'kami@elitemountain.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-1-4567123', 'Guide Service', 'Professional mountain guiding services with certified high-altitude guides.', 'Thamel, Kathmandu', 1, 1, 1, 27.7140, 85.3135, 'https://elitemountainguides.com', '{"facebook": "https://facebook.com/elitemountain", "instagram": "@elitemountain"}', 'Verified', 1, 4.9, 187, 450),

('Cultural Heritage Guides', 'Laxmi Shakya', 'laxmi@culturalguides.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-1-6677889', 'Guide Service', 'Expert cultural and heritage guides specializing in Nepal history and traditions.', 'Bhaktapur', 3, 1, 1, 27.6728, 85.4274, 'https://culturalguides.com', '{"facebook": "https://facebook.com/culturalguides"}', 'Verified', 1, 4.6, 98, 280),

('Wildlife Expert Guides', 'Narayan Chaudhary', 'narayan@wildlifeguides.com', '$2b$12$LQv3c1yqBwLFRHP4kXCvCOIhd7U7J.vDAOU9mMjn1iuS3dqTGlpie', '+977-56-580789', 'Guide Service', 'Specialized wildlife and bird watching guides for national parks and reserves.', 'Sauraha, Chitwan', 8, 3, 1, 27.5792, 84.4985, 'https://wildlifeguides.com', '{"instagram": "@wildlifeguides"}', 'Verified', 1, 4.5, 142, 320);

-- Insert Accommodations
INSERT INTO accommodations (provider_id, name, slug, accommodation_type, description, short_description, address, city_id, state_id, country_id, latitude, longitude, price_per_night, currency_code, price_range, total_rooms, max_guests, amenities, has_wifi, has_parking, has_restaurant, has_room_service, has_laundry, has_ac, has_hot_water, pet_friendly, has_generator, average_rating, total_reviews, total_bookings, is_active, is_featured, verification_status, phone, email, website) VALUES

(1, 'Himalayan Grand Hotel', 'himalayan-grand-hotel', 'Hotel', 'Experience luxury in the heart of Kathmandu at our premier hotel featuring traditional Nepali architecture blended with modern amenities. Located on prestigious Durbar Marg, we offer easy access to major attractions, shopping, and business districts.', 'Luxury hotel in Kathmandu with traditional architecture and modern amenities', 'Durbar Marg, Kathmandu', 1, 1, 1, 27.7051, 85.3169, 12000, 'NPR', 'Luxury', 45, 90, '["Free WiFi", "Spa", "Fitness Center", "Business Center", "Concierge", "Airport Shuttle"]', 1, 1, 1, 1, 1, 1, 1, 0, 1, 4.5, 245, 1250, 1, 1, 'Verified', '+977-1-4234567', 'reservations@himalayangrand.com', 'https://himalayangrand.com'),

(2, 'Everest View Lodge', 'everest-view-lodge', 'Lodge', 'Wake up to breathtaking views of the world\'s highest peaks at our traditional mountain lodge in Namche Bazaar. Perfect base for Everest Base Camp trekkers, offering authentic Sherpa hospitality and hearty mountain cuisine.', 'Traditional mountain lodge with spectacular Everest views', 'Namche Bazaar, Solukhumbu', 15, 1, 1, 27.8040, 86.7134, 5500, 'NPR', 'Mid-range', 12, 24, '["Mountain Views", "Traditional Architecture", "Trekking Equipment Storage", "Hot Meals"]', 0, 0, 1, 0, 0, 0, 1, 0, 1, 4.7, 189, 890, 1, 1, 'Verified', '+977-38-440234', 'info@everestview.com', 'https://everestviewlodge.com'),

(3, 'Pokhara Lake Resort', 'pokhara-lake-resort', 'Resort', 'Nestled on the shores of pristine Phewa Lake with stunning Annapurna mountain backdrop. Our resort offers the perfect blend of relaxation and adventure, featuring lake activities, mountain views, and easy access to Pokhara attractions.', 'Lakeside resort with Phewa Lake and mountain views', 'Lakeside, Pokhara', 2, 2, 1, 28.2090, 83.9595, 8500, 'NPR', 'Mid-range', 35, 70, '["Lake Views", "Swimming Pool", "Kayak Rental", "Mountain Biking", "Yoga Classes"]', 1, 1, 1, 1, 1, 1, 1, 1, 1, 4.3, 156, 780, 1, 0, 'Verified', '+977-61-234567', 'bookings@pokharalake.com', 'https://pokharalakeresort.com'),

(4, 'Chitwan Safari Camp', 'chitwan-safari-camp', 'Camping', 'Immerse yourself in nature at our eco-friendly safari camp in Chitwan National Park. Experience authentic jungle life with comfortable tents, wildlife viewing, and traditional Tharu cultural programs in a pristine natural setting.', 'Eco-friendly safari camp in Chitwan National Park', 'Sauraha, Chitwan', 8, 3, 1, 27.5794, 84.4983, 6500, 'NPR', 'Mid-range', 20, 40, '["Wildlife Safari", "Bird Watching", "Canoe Trips", "Cultural Programs", "Nature Walks"]', 0, 1, 1, 0, 1, 0, 1, 0, 1, 4.4, 203, 650, 1, 1, 'Verified', '+977-56-580123', 'safari@chitwansafari.com', 'https://chitwansafari.com'),

(5, 'Bhaktapur Heritage Home', 'bhaktapur-heritage-home', 'Homestay', 'Step back in time at our beautifully restored traditional Newari house in historic Bhaktapur. Experience authentic local life, traditional architecture, and warm family hospitality while exploring ancient temples and squares.', 'Traditional Newari homestay in historic Bhaktapur', 'Durbar Square, Bhaktapur', 3, 1, 1, 27.6712, 85.4278, 4500, 'NPR', 'Budget', 6, 12, '["Traditional Architecture", "Cultural Experience", "Home-cooked Meals", "Heritage Location"]', 1, 0, 0, 0, 1, 0, 1, 0, 0, 4.6, 127, 340, 1, 0, 'Verified', '+977-1-6612345', 'stay@bhaktapurhome.com', 'https://bhaktapurhome.com'),

-- Additional accommodations for variety
(1, 'Kathmandu Guest House', 'kathmandu-guest-house', 'Guesthouse', 'Historic guesthouse in the heart of Thamel, offering comfortable accommodation for budget travelers and backpackers. A legendary establishment that has been welcoming travelers for decades.', 'Historic guesthouse in Thamel for budget travelers', 'Thamel, Kathmandu', 1, 1, 1, 27.7144, 85.3131, 3500, 'NPR', 'Budget', 25, 50, '["Historic Building", "Garden Courtyard", "Travel Desk", "Luggage Storage"]', 1, 0, 1, 0, 1, 0, 1, 0, 1, 4.1, 189, 567, 1, 0, 'Verified', '+977-1-4700632', 'info@ktmgh.com', 'https://ktmgh.com'),

(3, 'Annapurna Base Camp Lodge', 'annapurna-base-camp-lodge', 'Lodge', 'Mountain lodge on the Annapurna Base Camp trek route, offering comfortable accommodation and stunning mountain views. Perfect rest stop for trekkers exploring the Annapurna region.', 'Mountain lodge on ABC trek route with stunning views', 'Deurali, Kaski', 2, 2, 1, 28.5219, 83.8932, 4800, 'NPR', 'Mid-range', 8, 16, '["Mountain Views", "Trekking Meals", "Equipment Drying Room", "First Aid"]', 0, 0, 1, 0, 0, 0, 1, 0, 1, 4.4, 156, 432, 1, 0, 'Verified', '+977-61-540123', 'annapurnabc@lodge.com', NULL);

-- Insert Local Services
INSERT INTO local_services (provider_id, name, slug, service_type, category, description, short_description, base_price, currency_code, pricing_type, price_range, duration_hours, max_capacity, min_advance_booking, cancellation_policy, service_area, pickup_available, pickup_locations, inclusions, exclusions, requirements, equipment_type, equipment_condition, available_days, seasonal_availability, average_rating, total_reviews, total_bookings, is_active, is_featured, verification_status, contact_person, phone, email, whatsapp, safety_certifications, insurance_covered) VALUES

(6, 'Everest Base Camp Trek', 'everest-base-camp-trek', 'Tour Package', 'Mountain Trekking', 'Join our classic 14-day Everest Base Camp trek, the ultimate Himalayan adventure. Experience Sherpa culture, Buddhist monasteries, and breathtaking mountain views culminating at the base of the world\'s highest peak.', 'Classic 14-day trek to Everest Base Camp with expert guides', 85000, 'NPR', 'Per Person', 'Premium', 336, 12, 72, 'Free cancellation up to 7 days before departure. 50% refund for cancellations 3-7 days prior.', '["Lukla", "Namche Bazaar", "Tengboche", "Dingboche", "Lobuche", "Gorak Shep", "Everest Base Camp"]', 1, '["Tribhuvan International Airport", "Domestic Airport"]', '["Airport transfers", "Domestic flights", "Accommodation", "Meals during trek", "Permits", "Experienced guide", "Porter service", "First aid kit"]', '["International flights", "Travel insurance", "Personal expenses", "Tips for guides/porters", "Extra accommodation in Kathmandu"]', '["Good physical fitness", "Previous trekking experience recommended", "Valid passport", "Travel insurance"]', NULL, NULL, '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', '["September", "October", "November", "March", "April", "May"]', 4.8, 512, 2150, 1, 1, 'Verified', 'Ang Tshering Sherpa', '+977-1-4567890', 'trek@himalayanadv.com', '+977-9851234567', '["Wilderness First Aid", "Mountain Guide Certification", "TIMS Certified"]', 1),

(7, 'Kathmandu Valley Cultural Tour', 'kathmandu-valley-cultural-tour', 'Cultural Experience', 'Heritage Tour', 'Discover the rich cultural heritage of Kathmandu Valley with our expert guides. Visit UNESCO World Heritage Sites including Durbar Squares, ancient temples, and traditional craft workshops.', 'Full-day cultural tour of Kathmandu Valley heritage sites', 4500, 'NPR', 'Per Person', 'Mid-range', 8, 15, 24, 'Free cancellation up to 24 hours before tour. No refund for same-day cancellations.', '["Kathmandu", "Bhaktapur", "Patan", "Swayambhunath", "Pashupatinath", "Boudhanath"]', 1, '["Major hotels in Thamel", "Durbar Marg area", "Patan area"]', '["Professional guide", "Transportation", "Entrance fees", "Cultural demonstrations", "Traditional lunch"]', '["Personal expenses", "Shopping", "Tips", "Drinks"]', '["Comfortable walking shoes", "Respectful dress for temples", "Camera"]', NULL, NULL, '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', '["January", "February", "March", "April", "May", "September", "October", "November", "December"]', 4.5, 298, 1420, 1, 0, 'Verified', 'Binod Pandey', '+977-1-5555555', 'culture@nepalcultural.com', '+977-9876543212', '["Cultural Guide Certification", "First Aid Training"]', 1),

(8, 'Complete Trekking Gear Rental', 'complete-trekking-gear-rental', 'Equipment Rental', 'Trekking Equipment', 'Rent high-quality trekking and mountaineering equipment for your Nepal adventure. From sleeping bags to down jackets, we have everything you need for a safe and comfortable trek.', 'High-quality trekking equipment rental for all Nepal treks', 1500, 'NPR', 'Per Day', 'Mid-range', 24, 50, 12, 'Equipment must be returned in same condition. Damage charges apply. No refund for early returns.', '["Kathmandu", "Pokhara", "Lukla", "Jomsom"]', 1, '["Thamel area", "Lakeside Pokhara", "Lukla Airport"]', '["Equipment inspection", "Fitting service", "Replacement guarantee", "24/7 support"]', '["Damage charges", "Late return fees", "Cleaning fees for heavily soiled items"]', '["Valid ID", "Security deposit", "Equipment checklist signature"]', 'Trekking Gear', 'Excellent', '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', '["January", "February", "March", "April", "May", "September", "October", "November", "December"]', 4.6, 187, 890, 1, 0, 'Verified', 'Mingma Sherpa', '+977-1-4445566', 'rental@adventuregear.com', '+977-9876543210', '["Equipment Safety Certification"]', 1),

(9, 'Annapurna Circuit Transport', 'annapurna-circuit-transport', 'Transportation', 'Trekking Transport', 'Reliable transportation services for Annapurna Circuit and other trekking routes. Comfortable jeeps and buses with experienced drivers familiar with mountain roads.', 'Transportation service for Annapurna Circuit and mountain areas', 3500, 'NPR', 'Per Person', 'Mid-range', 8, 12, 24, 'Free cancellation up to 48 hours. Weather-related cancellations fully refunded.', '["Pokhara", "Besisahar", "Manang", "Muktinath", "Jomsom", "Tatopani"]', 1, '["Pokhara bus park", "Major hotels", "Airport"]', '["Professional driver", "Vehicle insurance", "Fuel", "Permits for restricted areas"]', '["Meals during journey", "Accommodation", "Personal expenses", "Tips"]', '["Valid passport", "TIMS card for trekking areas"]', NULL, NULL, '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', '["March", "April", "May", "September", "October", "November"]', 4.4, 156, 670, 1, 0, 'Verified', 'Dil Bahadur Gurung', '+977-61-987654', 'transport@annapurnatransport.com', '+977-9841567890', '["Commercial Driving License", "Mountain Driving Certification"]', 1),

(10, 'Chitwan Jungle Safari Experience', 'chitwan-jungle-safari-experience', 'Adventure Activity', 'Wildlife Safari', 'Experience the wilderness of Chitwan National Park with our comprehensive safari package. Spot rhinos, tigers, elephants and diverse bird species with expert Tharu guides.', 'Complete jungle safari experience in Chitwan National Park', 7500, 'NPR', 'Per Person', 'Mid-range', 48, 8, 24, 'Free cancellation up to 48 hours. Weather and park closure refunds available.', '["Chitwan National Park", "Sauraha", "Bharatpur"]', 1, '["Sauraha hotels", "Bharatpur airport", "Bus station"]', '["Jungle safari", "Canoe trip", "Elephant breeding center visit", "Tharu cultural program", "Bird watching", "Nature walk", "Meals", "Accommodation"]', '["Park entrance fees", "Personal expenses", "Alcoholic beverages", "Tips"]', '["Comfortable outdoor clothing", "Hat", "Sunscreen", "Binoculars recommended"]', NULL, NULL, '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', '["October", "November", "December", "January", "February", "March", "April"]', 4.7, 234, 1120, 1, 1, 'Verified', 'Ganga Ram Tharu', '+977-56-580456', 'safari@chitwanjungle.com', '+977-9851789012', '["Wildlife Guide Certification", "First Aid Training"]', 1);

-- Insert Guide Services
INSERT INTO guide_services (provider_id, guide_name, slug, guide_type, age, gender, photo_url, bio, experience_years, languages, specializations, expertise_areas, certifications, license_number, first_aid_certified, daily_rate, hourly_rate, currency_code, pricing_notes, available_days, seasonal_availability, advance_booking_required, max_group_size, equipment_provided, transportation_provided, accommodation_arranged, meal_arrangement, base_location, service_areas, emergency_training, rescue_experience, insurance_coverage, average_rating, total_reviews, total_trips, success_rate, is_active, is_featured, verification_status, availability_status, phone, email, whatsapp, social_media) VALUES

(11, 'Kami Rita Sherpa', 'kami-rita-sherpa', 'Mountain Guide', 45, 'Male', NULL, 'World record holder for most Everest summits with 25+ successful ascents. Leading high-altitude expeditions for over 20 years with perfect safety record. Expert in technical climbing and high-altitude medicine.', 22, '[{"language": "Nepali", "proficiency": "Native"}, {"language": "English", "proficiency": "Fluent"}, {"language": "Sherpa", "proficiency": "Native"}, {"language": "Hindi", "proficiency": "Conversational"}]', '["High Altitude Mountaineering", "Technical Rock Climbing", "Ice Climbing", "Rescue Operations", "High Altitude Medicine"]', '["Mount Everest", "Cho Oyu", "Lhotse", "Makalu", "Manaslu", "Ama Dablam", "Island Peak"]', '["IFMGA Mountain Guide", "Wilderness First Responder", "High Altitude Medicine Certificate", "Rescue Specialist"]', 'MG-001-2019', 1, 15000, 2000, 'NPR', 'Rates vary based on expedition difficulty and duration. Group discounts available.', '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', '["March", "April", "May", "September", "October", "November"]', 168, 6, '["Technical climbing gear", "Safety equipment", "Emergency communication devices", "First aid kit"]', 0, 1, 1, 'Kathmandu', '["Everest Region", "Annapurna", "Manaslu", "Langtang", "Dolpo"]', 1, 1, 1, 4.9, 187, 450, 100.00, 1, 1, 'Verified', 'Available', '+977-1-4567123', 'kami@elitemountain.com', '+977-9841123456', '{"instagram": "@kami_rita_sherpa", "facebook": "https://facebook.com/kamirita"}'),

(12, 'Laxmi Shakya', 'laxmi-shakya', 'Cultural Guide', 38, 'Female', NULL, 'Expert in Newar culture and traditions with PhD in Nepal History. Specializes in heritage walks through Kathmandu Valley UNESCO sites. Fluent storyteller bringing ancient history to life.', 15, '[{"language": "Nepali", "proficiency": "Native"}, {"language": "English", "proficiency": "Fluent"}, {"language": "Newari", "proficiency": "Native"}, {"language": "Hindi", "proficiency": "Fluent"}, {"language": "German", "proficiency": "Intermediate"}]', '["Newar Culture", "Buddhist Heritage", "Hindu Traditions", "Traditional Arts", "Architecture History", "Festival Celebrations"]', '["Kathmandu Durbar Square", "Bhaktapur", "Patan", "Swayambhunath", "Boudhanath", "Pashupatinath"]', '["Cultural Guide License", "PhD Nepal History", "UNESCO Heritage Specialist", "Traditional Arts Certificate"]', 'CG-045-2018', 1, 5500, 800, 'NPR', 'Half-day and full-day tours available. Group discounts for 6+ people.', '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', '["January", "February", "March", "April", "May", "September", "October", "November", "December"]', 24, 15, '["Cultural materials", "Heritage maps", "Traditional costume demonstrations"]', 1, 0, 0, 'Bhaktapur', '["Kathmandu Valley", "Bhaktapur", "Patan", "Kirtipur", "Changu Narayan"]', 1, 0, 1, 4.6, 98, 280, 98.50, 1, 0, 'Verified', 'Available', '+977-1-6677889', 'laxmi@culturalguides.com', '+977-9876123456', '{"facebook": "https://facebook.com/laxmi.culturalguide"}'),

(13, 'Narayan Chaudhary', 'narayan-chaudhary', 'Wildlife Guide', 42, 'Male', NULL, 'Senior naturalist with 18 years experience in Chitwan and Bardia National Parks. Expert bird watcher with record of 450+ species sighted in Nepal. Specializes in wildlife photography tours.', 18, '[{"language": "Nepali", "proficiency": "Native"}, {"language": "English", "proficiency": "Fluent"}, {"language": "Tharu", "proficiency": "Fluent"}, {"language": "Hindi", "proficiency": "Fluent"}]', '["Wildlife Tracking", "Bird Watching", "Wildlife Photography", "Jungle Survival", "Animal Behavior", "Conservation Education"]', '["Chitwan National Park", "Bardia National Park", "Koshi Tappu", "Parsa Wildlife Reserve", "Banke National Park"]', '["Senior Naturalist License", "Wildlife Photography Guide", "Bird Watching Specialist", "Conservation Training"]', 'WG-078-2017', 1, 4500, 650, 'NPR', 'Photography equipment available for rent. Early morning tours recommended for best wildlife viewing.', '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', '["October", "November", "December", "January", "February", "March", "April"]', 24, 10, '["Binoculars", "Bird identification guides", "Wildlife tracking equipment", "Photography tripods"]', 1, 0, 1, 'Sauraha, Chitwan', '["Chitwan National Park", "Bardia National Park", "Koshi Tappu Wildlife Reserve", "Parsa Wildlife Reserve"]', 1, 0, 1, 4.5, 142, 320, 96.80, 1, 0, 'Verified', 'Available', '+977-56-580789', 'narayan@wildlifeguides.com', '+977-9851654321', '{"instagram": "@narayan_wildlife"}'),

(11, 'Pemba Dorje Sherpa', 'pemba-dorje-sherpa', 'Trekking Guide', 35, 'Male', NULL, 'Experienced trekking guide specializing in Everest and Annapurna regions. Former speed climbing record holder with excellent safety record. Known for his knowledge of local culture and mountain weather patterns.', 12, '[{"language": "Nepali", "proficiency": "Native"}, {"language": "English", "proficiency": "Fluent"}, {"language": "Sherpa", "proficiency": "Native"}]', '["High Altitude Trekking", "Acclimatization Management", "Weather Assessment", "Route Planning", "Cultural Interpretation"]', '["Everest Base Camp", "Three Passes Trek", "Gokyo Lakes", "Annapurna Circuit", "Annapurna Base Camp", "Manaslu Circuit"]', '["Professional Trekking Guide", "Wilderness First Responder", "High Altitude Training"]', 'TG-156-2020', 1, 4000, 550, 'NPR', 'Specializes in high-altitude treks. Porter service can be arranged separately.', '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', '["March", "April", "May", "September", "October", "November"]', 48, 12, '["First aid kit", "Altitude sickness medication", "Emergency communication device"]', 0, 1, 1, 'Namche Bazaar', '["Everest Region", "Annapurna Region", "Langtang", "Manaslu"]', 1, 1, 1, 4.7, 156, 380, 98.90, 1, 0, 'Verified', 'Available', '+977-38-440567', 'pemba@elitemountain.com', '+977-9841567890', NULL),

(12, 'Rajesh Tamang', 'rajesh-tamang', 'City Guide', 29, 'Male', NULL, 'Young and enthusiastic Kathmandu city guide with degree in Tourism Management. Specializes in off-the-beaten-path experiences, local food tours, and modern Nepal culture. Speaks multiple languages fluently.', 8, '[{"language": "Nepali", "proficiency": "Native"}, {"language": "English", "proficiency": "Fluent"}, {"language": "Japanese", "proficiency": "Intermediate"}, {"language": "Korean", "proficiency": "Basic"}]', '["City Tours", "Food Tours", "Local Experiences", "Modern Culture", "Hidden Gems", "Photography Tours"]', '["Kathmandu City", "Thamel", "Asan Bazaar", "Local Markets", "Rooftop Restaurants", "Art Galleries"]', '["City Guide License", "Tourism Management Degree", "Food Safety Certificate"]', 'CG-234-2021', 1, 3500, 500, 'NPR', 'Food tours include tastings. Photography tours include photo editing tips.', '["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]', '["January", "February", "March", "April", "May", "September", "October", "November", "December"]', 12, 8, '["City maps", "Local recommendations", "Photography tips", "Translation service"]', 1, 0, 0, 'Kathmandu', '["Kathmandu City", "Patan", "Bhaktapur", "Kirtipur"]', 1, 0, 1, 4.3, 89, 210, 97.60, 1, 0, 'Verified', 'Available', '+977-1-5566778', 'rajesh@culturalguides.com', '+977-9876789012', '{"instagram": "@rajesh_ktmguide"}');

-- Insert Accommodation-Place Connections
INSERT INTO accommodation_place_connections (accommodation_id, place_id, distance_km, travel_time_minutes, transportation_method) VALUES
-- Himalayan Grand Hotel connections
(1, 1, 0.5, 10, 'Walking'),     -- Kathmandu Durbar Square
(1, 3, 2.1, 15, 'Taxi'),       -- Swayambhunath
(1, 4, 5.2, 25, 'Taxi'),       -- Boudhanath
(1, 5, 7.8, 30, 'Taxi'),       -- Pashupatinath

-- Everest View Lodge connections
(2, 10, 0.1, 2, 'Walking'),    -- Everest Base Camp (nearby in Khumbu)
(2, 15, 5.2, 180, 'Trekking'), -- Another mountain location

-- Pokhara Lake Resort connections
(3, 6, 1.2, 10, 'Walking'),    -- Phewa Lake
(3, 7, 15.2, 45, 'Taxi'),      -- Sarangkot

-- Chitwan Safari Camp connections
(4, 11, 2.1, 15, 'Jeep'),      -- Chitwan National Park
(4, 12, 8.5, 30, 'Jeep'),      -- Nearby wildlife area

-- Bhaktapur Heritage Home connections
(5, 2, 0.2, 5, 'Walking'),     -- Bhaktapur Durbar Square
(5, 1, 12.5, 45, 'Bus'),       -- Kathmandu Durbar Square

-- Additional connections for Kathmandu Guest House
(6, 1, 1.8, 20, 'Walking'),    -- Kathmandu Durbar Square
(6, 3, 2.5, 25, 'Walking'),    -- Swayambhunath
(6, 4, 6.2, 35, 'Taxi');       -- Boudhanath

-- Insert Service-Place Connections
INSERT INTO service_place_connections (service_id, place_id, relevance_score, connection_type) VALUES
-- Everest Base Camp Trek connections
(1, 10, 10.0, 'Direct Service'),    -- Everest Base Camp
(1, 15, 9.5, 'Direct Service'),     -- Khumbu region places
(1, 1, 7.0, 'Transportation'),      -- Kathmandu (starting point)

-- Kathmandu Valley Cultural Tour connections
(2, 1, 10.0, 'Direct Service'),     -- Kathmandu Durbar Square
(2, 2, 10.0, 'Direct Service'),     -- Bhaktapur Durbar Square
(2, 3, 9.8, 'Direct Service'),      -- Swayambhunath
(2, 4, 9.8, 'Direct Service'),      -- Boudhanath
(2, 5, 9.5, 'Direct Service'),      -- Pashupatinath

-- Trekking Gear Rental connections
(3, 10, 9.5, 'Related Activity'),   -- Everest Base Camp
(3, 6, 8.5, 'Related Activity'),    -- Annapurna region
(3, 7, 8.0, 'Related Activity'),    -- Other trekking areas

-- Transport service connections
(4, 6, 9.0, 'Transportation'),      -- Annapurna areas
(4, 7, 8.5, 'Transportation'),      -- Mountain regions

-- Chitwan Safari connections
(5, 11, 10.0, 'Direct Service'),    -- Chitwan National Park
(5, 12, 9.0, 'Related Activity');   -- Other wildlife areas

-- Insert Guide Place Expertise
INSERT INTO guide_place_expertise (guide_id, place_id, expertise_level, times_guided, last_guided, notes) VALUES
-- Kami Rita Sherpa expertise
(1, 10, 'Master', 187, '2023-11-15', 'World record holder for most Everest summits. Expert in all technical routes and weather patterns.'),
(1, 15, 'Expert', 95, '2023-10-20', 'Extensive knowledge of entire Khumbu region including alternative routes and emergency procedures.'),

-- Laxmi Shakya expertise
(2, 1, 'Master', 145, '2024-01-10', 'PhD specialization in Kathmandu Durbar Square history. Can provide detailed architectural and cultural insights.'),
(2, 2, 'Master', 132, '2024-01-08', 'Born and raised in Bhaktapur. Intimate knowledge of local traditions, festivals, and hidden stories.'),
(2, 3, 'Expert', 98, '2024-01-05', 'Specialized knowledge of Buddhist heritage and monkey temple legends.'),
(2, 4, 'Expert', 87, '2023-12-28', 'Expert in Tibetan Buddhist culture and stupa architecture.'),
(2, 5, 'Expert', 76, '2023-12-22', 'Deep understanding of Hindu traditions and temple rituals.'),

-- Narayan Chaudhary expertise
(3, 11, 'Master', 156, '2024-01-12', 'Senior naturalist with 18+ years in Chitwan. Expert in tiger behavior patterns and rhino tracking.'),
(3, 12, 'Expert', 89, '2023-12-15', 'Extensive bird watching expertise. Record holder for species identification in this region.'),

-- Pemba Dorje Sherpa expertise
(4, 10, 'Expert', 95, '2023-11-20', 'Former speed climbing record holder. Expert in acclimatization and weather assessment.'),
(4, 6, 'Expert', 78, '2023-10-15', 'Specialized in Annapurna region with knowledge of alternative routes and cultural sites.'),
(4, 15, 'Expert', 56, '2023-09-30', 'Experienced in various Himalayan regions with focus on safe high-altitude practices.'),

-- Rajesh Tamang expertise
(5, 1, 'Expert', 89, '2024-01-15', 'Local Kathmandu native with insider knowledge of city life, food culture, and hidden gems.'),
(5, 2, 'Intermediate', 45, '2023-12-20', 'Regular food and culture tours to historic Bhaktapur with focus on local experiences.'),
(5, 3, 'Intermediate', 34, '2023-12-10', 'Photography tours specializing in sunrise/sunset shots and cultural photography.');

-- Insert Sample Bookings
INSERT INTO service_bookings (booking_number, service_type, service_id, provider_id, customer_name, customer_email, customer_phone, customer_country, group_size, special_requests, check_in_date, check_out_date, booking_duration_days, base_price, additional_charges, discount_amount, total_amount, currency_code, payment_status, payment_method, advance_paid, balance_due, payment_reference, booking_status, confirmation_code, customer_notes, provider_notes, booking_date, confirmed_at, created_at) VALUES

('SB20240115A001', 'Accommodation', 1, 1, 'John Smith', 'john.smith@email.com', '+1-555-123-4567', 'United States', 2, 'Late check-in requested, anniversary celebration', '2024-02-15', '2024-02-18', 3, 36000, 2000, 0, 38000, 'NPR', 'Paid', 'Credit Card', 38000, 0, 'CC_TXN_20240115_001', 'Confirmed', 'HGH12345', 'Looking forward to our anniversary stay in Kathmandu!', 'VIP setup arranged for anniversary couple. Late check-in confirmed.', '2024-01-15 14:30:00', '2024-01-15 16:45:00', '2024-01-15 14:30:00'),

('SB20240116B002', 'Local Service', 1, 6, 'Sarah Johnson', 'sarah.j@email.com', '+1-555-987-6543', 'Canada', 1, 'Vegetarian meal preferences', '2024-03-01', '2024-03-14', 14, 85000, 5000, 8500, 81500, 'NPR', 'Partial', 'Bank Transfer', 40750, 40750, 'BT_TXN_20240116_002', 'Confirmed', 'EBC67890', 'First time in Nepal, very excited for EBC trek!', 'Vegetarian meals arranged. Experienced guide assigned. Pre-trek briefing scheduled.', '2024-01-16 10:15:00', '2024-01-16 12:30:00', '2024-01-16 10:15:00'),

('SB20240117C003', 'Guide Service', 2, 12, 'Hiroshi Tanaka', 'hiroshi.tanaka@email.jp', '+81-90-1234-5678', 'Japan', 4, 'Interested in traditional arts and crafts workshops', '2024-02-01', '2024-02-01', 1, 22000, 1000, 0, 23000, 'NPR', 'Paid', 'Cash', 23000, 0, 'CASH_20240117_003', 'Completed', 'CG11111', 'Wonderful cultural experience, highly recommend Laxmi as guide!', 'Excellent group, very interested in culture. Arranged special craft workshop visit.', '2024-01-17 09:00:00', '2024-01-17 09:30:00', '2024-01-17 09:00:00'),

('SB20240118D004', 'Accommodation', 2, 2, 'Emma Wilson', 'emma.w@email.com', '+44-7700-123456', 'United Kingdom', 1, 'Solo female traveler, safety important', '2024-04-10', '2024-04-12', 2, 11000, 0, 1100, 9900, 'NPR', 'Paid', 'Digital Wallet', 9900, 0, 'DW_TXN_20240118_004', 'Confirmed', 'EVL22222', 'Solo trekker, looking forward to mountain experience!', 'Solo female traveler, extra safety measures arranged. Mountain view room confirmed.', '2024-01-18 16:20:00', '2024-01-18 17:00:00', '2024-01-18 16:20:00'),

('SB20240119E005', 'Local Service', 5, 10, 'Michael Brown', 'michael.brown@email.com', '+61-412-345-678', 'Australia', 3, 'Photography focused safari, professional equipment needed', '2024-02-25', '2024-02-27', 2, 22500, 3000, 0, 25500, 'NPR', 'Pending', 'Credit Card', 12750, 12750, 'CC_PENDING_20240119_005', 'Pending', NULL, 'Wildlife photographer, need early morning and late evening safaris.', 'Photography equipment arranged. Professional wildlife photography guide assigned.', '2024-01-19 11:45:00', NULL, '2024-01-19 11:45:00'),

('SB20240120F006', 'Guide Service', 1, 11, 'Andreas Mueller', 'andreas.mueller@email.de', '+49-176-12345678', 'Germany', 2, 'Experienced climbers, technical route preferred', '2024-05-15', '2024-06-05', 21, 315000, 25000, 15000, 325000, 'NPR', 'Partial', 'Bank Transfer', 162500, 162500, 'BT_TXN_20240120_006', 'Confirmed', 'MG33333', 'Experienced Alpine climbers, looking for technical challenge on Everest.', 'Highly experienced team. Technical route via North Col confirmed. Full equipment check scheduled.', '2024-01-20 13:10:00', '2024-01-20 14:25:00', '2024-01-20 13:10:00'),

('SB20240121G007', 'Accommodation', 4, 4, 'Lisa Chen', 'lisa.chen@email.com', '+86-138-0013-8000', 'China', 2, 'Honeymoon trip, romantic setup requested', '2024-03-20', '2024-03-23', 3, 19500, 2500, 0, 22000, 'NPR', 'Paid', 'Credit Card', 22000, 0, 'CC_TXN_20240121_007', 'Confirmed', 'CSC44444', 'Honeymoon safari trip, very excited about wildlife experience!', 'Honeymoon couple, romantic tent setup arranged. Private safari options confirmed.', '2024-01-21 15:30:00', '2024-01-21 16:00:00', '2024-01-21 15:30:00'),

('SB20240122H008', 'Local Service', 2, 7, 'Pierre Dubois', 'pierre.dubois@email.fr', '+33-6-12-34-56-78', 'France', 6, 'French-speaking guide preferred, interested in Buddhism', '2024-02-10', '2024-02-10', 1, 27000, 0, 2700, 24300, 'NPR', 'Paid', 'Bank Transfer', 24300, 0, 'BT_TXN_20240122_008', 'Completed', 'CT55555', 'Magnifique experience culturelle! Guide très compétent en histoire bouddhiste.', 'French group, Buddhist heritage focus arranged. Monastery visits included. Excellent feedback received.', '2024-01-22 08:15:00', '2024-01-22 09:00:00', '2024-01-22 08:15:00');

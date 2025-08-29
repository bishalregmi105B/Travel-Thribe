-- Nepal Tourism Database - Complete Demo Data
-- Generated for comprehensive testing and development

-- Insert Countries
INSERT INTO `countries` (`id`, `name`, `iso_code`, `iso3_code`, `continent`, `currency_code`, `phone_code`, `timezone_offset`) VALUES
(1, 'Nepal', 'NP', 'NPL', 'Asia', 'NPR', '+977', '+05:45'),
(2, 'India', 'IN', 'IND', 'Asia', 'INR', '+91', '+05:30'),
(3, 'China', 'CN', 'CHN', 'Asia', 'CNY', '+86', '+08:00'),
(4, 'Bhutan', 'BT', 'BTN', 'Asia', 'BTN', '+975', '+06:00');

-- Insert States (Nepal's 7 Provinces)
INSERT INTO `states` (`id`, `country_id`, `name`, `code`) VALUES
(1, 1, 'Province No. 1', 'P1'),
(2, 1, 'Madhesh Province', 'P2'),
(3, 1, 'Bagmati Province', 'P3'),
(4, 1, 'Gandaki Province', 'P4'),
(5, 1, 'Lumbini Province', 'P5'),
(6, 1, 'Karnali Province', 'P6'),
(7, 1, 'Sudurpashchim Province', 'P7');

-- Insert Cities
INSERT INTO `cities` (`id`, `state_id`, `country_id`, `name`, `latitude`, `longitude`, `population`, `elevation_meters`, `timezone`) VALUES
(1, 3, 1, 'Kathmandu', 27.7172, 85.3240, 1442271, 1400, 'Asia/Kathmandu'),
(2, 3, 1, 'Bhaktapur', 27.6710, 85.4298, 83658, 1401, 'Asia/Kathmandu'),
(3, 3, 1, 'Lalitpur', 27.6588, 85.3247, 284922, 1400, 'Asia/Kathmandu'),
(4, 4, 1, 'Pokhara', 28.2096, 83.9856, 518452, 827, 'Asia/Kathmandu'),
(5, 5, 1, 'Lumbini', 27.4833, 83.2667, 63000, 150, 'Asia/Kathmandu'),
(6, 1, 1, 'Ilam', 26.9000, 87.9167, 39400, 1200, 'Asia/Kathmandu'),
(7, 6, 1, 'Jumla', 29.2742, 82.1822, 54500, 2347, 'Asia/Kathmandu'),
(8, 4, 1, 'Gorkha', 28.0000, 84.6333, 57604, 1135, 'Asia/Kathmandu'),
(9, 1, 1, 'Dhankuta', 26.9833, 87.3500, 43424, 1200, 'Asia/Kathmandu'),
(10, 4, 1, 'Manang', 28.6667, 84.0167, 9587, 3519, 'Asia/Kathmandu'),
(11, 1, 1, 'Solukhumbu', 27.7000, 86.7000, 107686, 2540, 'Asia/Kathmandu'),
(12, 2, 1, 'Janakpur', 26.7288, 85.9244, 173061, 77, 'Asia/Kathmandu'),
(13, 7, 1, 'Dadeldhura', 29.3000, 80.5833, 142094, 1538, 'Asia/Kathmandu'),
(14, 4, 1, 'Mustang', 28.7833, 83.7833, 13452, 2566, 'Asia/Kathmandu'),
(15, 3, 1, 'Chitwan', 27.5333, 84.3500, 579984, 415, 'Asia/Kathmandu');

-- Insert Places (Tourist Attractions)
INSERT INTO `places` (`id`, `name`, `slug`, `short_description`, `full_description`, `category_id`, `city_id`, `state_id`, `country_id`, `address`, `latitude`, `longitude`, `altitude_meters`, `phone`, `email`, `website`, `opening_hours`, `best_time_to_visit`, `estimated_duration`, `difficulty_level`, `entry_fee`, `currency_code`, `is_free`, `average_rating`, `total_reviews`, `popularity_score`, `view_count`, `has_parking`, `has_restrooms`, `has_restaurant`, `has_gift_shop`, `is_wheelchair_accessible`, `allows_pets`, `has_wifi`, `has_guided_tours`, `status`, `featured`, `verified`) VALUES

-- Cultural/Religious Sites
(1, 'Pashupatinath Temple', 'pashupatinath-temple', 'Sacred Hindu temple dedicated to Lord Shiva', 'Pashupatinath Temple is a famous and sacred Hindu temple complex that is located on the banks of the Bagmati River, approximately 5 kilometres northeast of Kathmandu in the eastern part of Kathmandu valley, the capital of Nepal. The temple serves as the seat of the national deity, Lord Pashupatinath.', 4, 1, 3, 1, 'Pashupatinath Road, Kathmandu 44600', 27.7106, 85.3481, 1296, '+977-1-4470309', 'info@pashupati.org.np', 'http://pashupatinath.org.np', '{"monday": "04:00-19:00", "tuesday": "04:00-19:00", "wednesday": "04:00-19:00", "thursday": "04:00-19:00", "friday": "04:00-19:00", "saturday": "04:00-19:00", "sunday": "04:00-19:00"}', 'October to March', '2-3 hours', 'Easy', 1000.00, 'NPR', 0, 4.60, 1247, 95, 15420, 1, 1, 1, 1, 0, 0, 0, 1, 'Published', 1, 1),

(2, 'Boudhanath Stupa', 'boudhanath-stupa', 'One of the largest Buddhist stupas in the world', 'Boudhanath is a stupa in Kathmandu, Nepal. Located about 11 km from the center and northeastern outskirts of Kathmandu, its massive mandala makes it one of the largest spherical stupas in Nepal and the world. The influx of large populations of refugees from Tibet has seen the construction of over 50 gompas around Boudhanath.', 4, 1, 3, 1, 'Boudha, Kathmandu 44600', 27.7215, 85.3622, 1350, '+977-1-4470123', 'info@boudhanath.org', NULL, '{"monday": "05:00-18:00", "tuesday": "05:00-18:00", "wednesday": "05:00-18:00", "thursday": "05:00-18:00", "friday": "05:00-18:00", "saturday": "05:00-18:00", "sunday": "05:00-18:00"}', 'October to April', '1-2 hours', 'Easy', 400.00, 'NPR', 0, 4.50, 892, 88, 12890, 1, 1, 1, 1, 1, 0, 1, 0, 'Published', 1, 1),

(3, 'Swayambhunath Temple', 'swayambhunath-temple', 'Ancient Buddhist temple also known as Monkey Temple', 'Swayambhunath is an ancient religious architecture atop a hill in the Kathmandu Valley, west of Kathmandu city. The Tibetan name for the site means Sublime Trees, for the many varieties of trees found on the hill. However, Shingun may be from the Newari term for the site, Swayambhu, meaning self-sprung.', 4, 1, 3, 1, 'Swayambhu, Kathmandu', 27.7149, 85.2906, 1414, '+977-1-4271302', NULL, NULL, '{"monday": "06:00-18:00", "tuesday": "06:00-18:00", "wednesday": "06:00-18:00", "thursday": "06:00-18:00", "friday": "06:00-18:00", "saturday": "06:00-18:00", "sunday": "06:00-18:00"}', 'October to March', '1-2 hours', 'Moderate', 200.00, 'NPR', 0, 4.40, 756, 85, 11200, 0, 1, 1, 1, 0, 0, 0, 0, 'Published', 1, 1),

(4, 'Durbar Square Kathmandu', 'durbar-square-kathmandu', 'Historic royal palace complex', 'Kathmandu Durbar Square in front of the old royal palace of the former Kathmandu Kingdom is one of three Durbar Squares in the Kathmandu Valley in Nepal, all of which are UNESCO World Heritage Sites. Several buildings in the Square collapsed due to a major earthquake on 25 April 2015.', 1, 1, 3, 1, 'Kathmandu Durbar Square, Kathmandu', 27.7045, 85.3077, 1400, '+977-1-4220818', NULL, NULL, '{"monday": "06:00-19:00", "tuesday": "06:00-19:00", "wednesday": "06:00-19:00", "thursday": "06:00-19:00", "friday": "06:00-19:00", "saturday": "06:00-19:00", "sunday": "06:00-19:00"}', 'October to April', '2-3 hours', 'Easy', 1000.00, 'NPR', 0, 4.30, 634, 82, 9800, 0, 1, 1, 1, 0, 0, 0, 1, 'Published', 1, 1),

(5, 'Bhaktapur Durbar Square', 'bhaktapur-durbar-square', 'Medieval city with stunning architecture', 'Bhaktapur Durbar Square is the royal palace of the old Bhaktapur Kingdom, 1400m above sea level. It is a UNESCO World Heritage Site. The Bhaktapur Durbar Square is located in the current town of Bhaktapur, also known as Bhadgaon, which lies 13 km east of Kathmandu.', 1, 2, 3, 1, 'Bhaktapur Durbar Square, Bhaktapur', 27.6712, 85.4277, 1401, '+977-1-6610231', NULL, NULL, '{"monday": "08:00-17:00", "tuesday": "08:00-17:00", "wednesday": "08:00-17:00", "thursday": "08:00-17:00", "friday": "08:00-17:00", "saturday": "08:00-17:00", "sunday": "08:00-17:00"}', 'October to March', '3-4 hours', 'Easy', 1500.00, 'NPR', 0, 4.70, 1124, 92, 14560, 1, 1, 1, 1, 0, 0, 0, 1, 'Published', 1, 1),

-- Natural Attractions
(6, 'Mount Everest Base Camp', 'mount-everest-base-camp', 'Base camp of the world\'s highest mountain', 'Everest Base Camp is either of two base camps on opposite sides of Mount Everest. South Base Camp is in Nepal at an altitude of 5,364 metres, while North Base Camp is in Tibet, China at 5,150 metres. These camps are primarily used by mountaineers to acclimatize and prepare for their summit attempts.', 2, 11, 1, 1, 'Solukhumbu District, Nepal', 28.0018, 86.8523, 5364, NULL, NULL, NULL, NULL, 'March to May, September to November', '12-16 days', 'Expert', 0.00, 'NPR', 1, 4.80, 892, 98, 18900, 0, 0, 0, 0, 0, 0, 0, 1, 'Published', 1, 1),

(7, 'Annapurna Base Camp', 'annapurna-base-camp', 'Spectacular mountain trek destination', 'Annapurna Base Camp is a grade 4 trek that goes to the base of the tenth-highest mountain in the world, Mount Annapurna I. The trek is usually 7–13 days long, though 7–9 days being more common, depends on what route is taken and whether the 4,130-metre high viewpoint Poon Hill is included.', 2, 4, 4, 1, 'Annapurna Conservation Area, Nepal', 28.5312, 83.8703, 4130, NULL, NULL, NULL, NULL, 'March to May, September to November', '7-13 days', 'Challenging', 0.00, 'NPR', 1, 4.75, 756, 95, 16700, 0, 0, 0, 0, 0, 0, 0, 1, 'Published', 1, 1),

(8, 'Chitwan National Park', 'chitwan-national-park', 'UNESCO World Heritage wildlife sanctuary', 'Chitwan National Park is the first national park in Nepal. Formerly called Royal Chitwan National Park, it was established in 1973 and granted the status of a World Heritage Site in 1984. It covers an area of 952.63 km² and is located in the subtropical Inner Terai lowlands of south-central Nepal.', 10, 15, 3, 1, 'Chitwan National Park, Nepal', 27.5291, 84.3542, 415, '+977-56-580057', 'info@chitwannationalpark.gov.np', 'http://www.chitwannationalpark.gov.np', '{"monday": "06:00-18:00", "tuesday": "06:00-18:00", "wednesday": "06:00-18:00", "thursday": "06:00-18:00", "friday": "06:00-18:00", "saturday": "06:00-18:00", "sunday": "06:00-18:00"}', 'October to March', '2-3 days', 'Easy', 2000.00, 'NPR', 0, 4.65, 943, 90, 13450, 1, 1, 1, 1, 0, 0, 1, 1, 'Published', 1, 1),

(9, 'Phewa Lake', 'phewa-lake', 'Beautiful lake in Pokhara with mountain views', 'Phewa Lake, Phewa Tal or Fewa Lake is a freshwater lake in Nepal formerly called Baidam Tal located in the south of the Pokhara Valley that includes Pokhara city; parts of Sarangkot and Kaskikot. The lake is stream-fed but a dam regulates the water reserve, therefore, the lake is classified as semi-natural freshwater lake.', 2, 4, 4, 1, 'Lakeside, Pokhara', 28.2090, 83.9595, 784, NULL, NULL, NULL, '{"monday": "00:00-23:59", "tuesday": "00:00-23:59", "wednesday": "00:00-23:59", "thursday": "00:00-23:59", "friday": "00:00-23:59", "saturday": "00:00-23:59", "sunday": "00:00-23:59"}', 'September to May', '2-4 hours', 'Easy', 0.00, 'NPR', 1, 4.55, 1089, 87, 12800, 1, 1, 1, 1, 1, 1, 1, 0, 'Published', 1, 1),

(10, 'Sarangkot', 'sarangkot', 'Famous sunrise viewpoint near Pokhara', 'Sarangkot is a village and former Village Development Committee on a mountain ridge at 1,600m altitude in Kaski District in the Gandaki Province of central Nepal. It is 5 km from Pokhara-17, Budhibazar (also spelled Purano Bazaar). From Sarangkot, on clear days, the Annapurna range can be seen to the north.', 2, 4, 4, 1, 'Sarangkot, Pokhara', 28.2429, 83.9393, 1600, NULL, NULL, NULL, NULL, 'Year round', 'Half day', 'Moderate', 0.00, 'NPR', 1, 4.40, 567, 83, 10200, 1, 1, 1, 1, 0, 0, 0, 0, 'Published', 0, 1),

-- Adventure Activities
(11, 'Everest Skydiving', 'everest-skydiving', 'Extreme skydiving experience near Mount Everest', 'Experience the ultimate adrenaline rush with a tandem skydive near the world\'s highest peak. Offered seasonally with experienced instructors, this once-in-a-lifetime adventure provides unparalleled views of the Himalayas and Mount Everest from 29,500 feet.', 6, 11, 1, 1, 'Syangboche Airport, Solukhumbu', 27.8107, 86.7122, 3720, '+977-1-4439375', 'info@everestskydive.com', 'http://www.everestskydive.com', NULL, 'October to December, March to May', '1 day', 'Expert', 2500.00, 'USD', 0, 4.90, 78, 99, 5600, 0, 1, 0, 1, 0, 0, 0, 1, 'Published', 1, 1),

(12, 'Tilicho Lake Trek', 'tilicho-lake-trek', 'Trek to one of the highest lakes in the world', 'Tilicho Lake is a lake located in the Manang district of Nepal, 55 kilometres as the crow flies from the city of Pokhara. It is situated at an altitude of 4,919 metres in the Annapurna range of the Himalayas. Another source lists the elevation of the lake as 4,949 metres.', 6, 10, 4, 1, 'Manang District, Nepal', 28.6833, 83.8500, 4919, NULL, NULL, NULL, NULL, 'March to May, September to November', '3-4 days extension', 'Challenging', 0.00, 'NPR', 1, 4.70, 234, 88, 7800, 0, 0, 0, 0, 0, 0, 0, 1, 'Published', 0, 1),

-- Religious/Cultural
(13, 'Lumbini', 'lumbini', 'Birthplace of Lord Buddha', 'Lumbini is a Buddhist pilgrimage site in the Rupandehi District of Lumbini Province in Nepal. It is the place where, according to Buddhist tradition, Queen Mahamayadevi gave birth to Siddhartha Gautama at around 623 BCE. Gautama, who achieved Enlightenment some time around 588 BCE, became Gautama Buddha and founded Buddhism.', 4, 5, 5, 1, 'Lumbini Development Trust, Lumbini', 27.4780, 83.2760, 150, '+977-71-580107', 'info@lumbini.gov.np', 'http://www.lumbini.gov.np', '{"monday": "05:00-19:00", "tuesday": "05:00-19:00", "wednesday": "05:00-19:00", "thursday": "05:00-19:00", "friday": "05:00-19:00", "saturday": "05:00-19:00", "sunday": "05:00-19:00"}', 'October to March', '1 full day', 'Easy', 200.00, 'NPR', 0, 4.85, 1456, 96, 17800, 1, 1, 1, 1, 1, 0, 1, 1, 'Published', 1, 1),

(14, 'Janaki Temple', 'janaki-temple', 'Important Hindu temple in Janakpur', 'Janaki Temple is a Hindu temple in Janakpur in the Mithila region of Nepal, dedicated to the Hindu goddess Sita. It is an example of Koiri Hindu architecture. It is often called Naulakha Mandir. Sita, also known as Janaki, was the princess of Videha and the consort of Rama, the prince of Ayodhya.', 4, 12, 2, 1, 'Janakpur, Nepal', 26.7281, 85.9250, 77, '+977-41-520544', NULL, NULL, '{"monday": "05:00-19:00", "tuesday": "05:00-19:00", "wednesday": "05:00-19:00", "thursday": "05:00-19:00", "friday": "05:00-19:00", "saturday": "05:00-19:00", "sunday": "05:00-19:00"}', 'October to April', '2-3 hours', 'Easy', 0.00, 'NPR', 1, 4.45, 423, 78, 8900, 1, 1, 1, 1, 0, 0, 0, 1, 'Published', 0, 1),

-- Adventure/Nature
(15, 'Langtang Valley Trek', 'langtang-valley-trek', 'Beautiful valley trek close to Kathmandu', 'The Langtang Valley trek is known as the valley of glaciers trek. It offers an opportunity to explore villages, climb small peaks and to visit glaciers at a comfortably low elevation. Langtang lies north of Kathmandu, near the border with Tibet. This area is inhabited by Tamang people whose religious practices, language and dress are similar to those of Tibet.', 6, 1, 3, 1, 'Langtang National Park, Nepal', 28.2167, 85.5500, 3430, NULL, NULL, NULL, NULL, 'March to May, September to November', '7-10 days', 'Moderate', 0.00, 'NPR', 1, 4.60, 445, 82, 9400, 0, 0, 0, 0, 0, 0, 0, 1, 'Published', 0, 1),

(16, 'Ghorepani Poon Hill Trek', 'ghorepani-poon-hill-trek', 'Popular short trek with mountain views', 'Poon Hill is a viewpoint on a small peak at 3,210 metres in the Dhawalagiri Zone, north-central Nepal. It lies in Myagdi District on the way to Annapurna base camp. Poon Hill gives a panoramic view of Dhaulagiri and Annapurna ranges. It is one of the most popular trekking destinations in Nepal.', 6, 4, 4, 1, 'Ghorepani, Myagdi District', 28.3896, 83.6854, 3210, NULL, NULL, NULL, NULL, 'March to May, September to November', '3-5 days', 'Moderate', 0.00, 'NPR', 1, 4.55, 678, 85, 11200, 0, 0, 1, 0, 0, 0, 0, 1, 'Published', 0, 1),

-- Museums & Architecture
(17, 'National Museum of Nepal', 'national-museum-nepal', 'Premier museum showcasing Nepalese culture', 'The National Museum of Nepal is the most important museum in the country, located in Chauni, Kathmandu. Established in 1928, the museum houses an impressive collection of weapons, art, and other culturally and historically significant objects of Nepal.', 3, 1, 3, 1, 'Chhauni, Kathmandu', 27.7000, 85.2931, 1350, '+977-1-4271504', 'info@nationalmuseum.gov.np', NULL, '{"monday": "10:00-17:00", "tuesday": "10:00-17:00", "wednesday": "10:00-17:00", "thursday": "10:00-17:00", "friday": "10:00-17:00", "saturday": "10:00-17:00", "sunday": "10:00-15:00"}', 'Year round', '2-3 hours', 'Easy', 100.00, 'NPR', 0, 4.20, 234, 65, 4500, 1, 1, 1, 1, 1, 0, 1, 1, 'Published', 0, 1),

(18, 'Nyatapola Temple', 'nyatapola-temple', 'Five-story pagoda temple in Bhaktapur', 'Nyatapola Temple is a five-tiered temple located in the central part of Bhaktapur, Nepal. It is the tallest monument within the city and is also the tallest temple of Nepal. This temple was commissioned by King Bhupatindra Malla and was completed in 1702 AD under the supervision of Dharani Rajbhandari.', 9, 2, 3, 1, 'Taumadhi Square, Bhaktapur', 27.6728, 85.4267, 1401, NULL, NULL, NULL, '{"monday": "06:00-18:00", "tuesday": "06:00-18:00", "wednesday": "06:00-18:00", "thursday": "06:00-18:00", "friday": "06:00-18:00", "saturday": "06:00-18:00", "sunday": "06:00-18:00"}', 'October to April', '1 hour', 'Easy', 0.00, 'NPR', 1, 4.35, 189, 72, 5200, 0, 1, 1, 1, 0, 0, 0, 0, 'Published', 0, 1),

-- Entertainment/Activities
(19, 'Paragliding in Pokhara', 'paragliding-pokhara', 'Tandem paragliding with mountain views', 'Experience the thrill of paragliding in Pokhara with professional pilots. Soar above the beautiful Phewa Lake and enjoy panoramic views of the Annapurna mountain range. Various packages available from short flights to cross-country adventures.', 6, 4, 4, 1, 'Sarangkot, Pokhara', 28.2429, 83.9393, 1600, '+977-61-463265', 'info@paraglidingpokhara.com', 'http://www.paraglidingpokhara.com', '{"monday": "07:00-17:00", "tuesday": "07:00-17:00", "wednesday": "07:00-17:00", "thursday": "07:00-17:00", "friday": "07:00-17:00", "saturday": "07:00-17:00", "sunday": "07:00-17:00"}', 'September to June', '1-3 hours', 'Easy', 8500.00, 'NPR', 0, 4.75, 567, 89, 12800, 1, 1, 1, 1, 0, 0, 1, 1, 'Published', 0, 1),

(20, 'Garden of Dreams', 'garden-of-dreams', 'Neo-classical garden in Kathmandu', 'The Garden of Dreams is a neo-classical historical garden in Kathmandu, the capital of Nepal. The garden was designed in the 1920s by Kishore Narshing, it belonged to Field Marshal Kaiser Sumsher Rana. The garden is famous for its European-style architecture and peaceful ambiance.', 2, 1, 3, 1, 'Tridevi Sadak, Kathmandu', 27.7172, 85.3150, 1350, '+977-1-4425340', NULL, NULL, '{"monday": "09:00-18:00", "tuesday": "09:00-18:00", "wednesday": "09:00-18:00", "thursday": "09:00-18:00", "friday": "09:00-18:00", "saturday": "09:00-18:00", "sunday": "09:00-18:00"}', 'Year round', '1-2 hours', 'Easy', 200.00, 'NPR', 0, 4.25, 345, 70, 6700, 1, 1, 1, 1, 1, 1, 1, 0, 'Published', 0, 1);

-- Insert Place Images
INSERT INTO `place_images` (`id`, `place_id`, `filename`, `original_filename`, `alt_text`, `caption`, `image_type`, `file_size`, `width`, `height`, `sort_order`, `is_primary`) VALUES
(1, 1, 'pashupatinath_main.jpg', 'pashupatinath_main.jpg', 'Pashupatinath Temple main entrance', 'Golden roof of Pashupatinath Temple', 'Main', 2048576, 1920, 1080, 0, 1),
(2, 1, 'pashupatinath_aarti.jpg', 'pashupatinath_aarti.jpg', 'Evening aarti ceremony', 'Devotees during evening prayers', 'Gallery', 1534567, 1600, 900, 1, 0),
(3, 1, 'pashupatinath_sadhu.jpg', 'pashupatinath_sadhu.jpg', 'Sadhu at Pashupatinath', 'Holy man blessing pilgrims', 'Gallery', 1876543, 1400, 1000, 2, 0),
(4, 2, 'boudhanath_overview.jpg', 'boudhanath_overview.jpg', 'Boudhanath Stupa aerial view', 'The massive stupa from above', 'Main', 2345678, 1920, 1080, 0, 1),
(5, 2, 'boudhanath_prayer_flags.jpg', 'boudhanath_prayer_flags.jpg', 'Colorful prayer flags', 'Prayer flags surrounding the stupa', 'Gallery', 1654321, 1600, 900, 1, 0),
(6, 3, 'swayambhunath_main.jpg', 'swayambhunath_main.jpg', 'Swayambhunath Temple complex', 'Ancient Buddhist temple on hilltop', 'Main', 2156789, 1920, 1080, 0, 1),
(7, 3, 'swayambhunath_monkeys.jpg', 'swayambhunath_monkeys.jpg', 'Monkeys at the temple', 'Sacred monkeys playing', 'Gallery', 1423456, 1400, 900, 1, 0),
(8, 4, 'kathmandu_durbar_palace.jpg', 'kathmandu_durbar_palace.jpg', 'Kathmandu Durbar Square palace', 'Historic royal palace complex', 'Main', 2567890, 1920, 1080, 0, 1),
(9, 5, 'bhaktapur_durbar_nyatapola.jpg', 'bhaktapur_durbar_nyatapola.jpg', 'Bhaktapur Durbar Square', 'Medieval architecture in Bhaktapur', 'Main', 2345671, 1920, 1080, 0, 1),
(10, 6, 'everest_base_camp_view.jpg', 'everest_base_camp_view.jpg', 'Mount Everest from base camp', 'Stunning view of world\'s highest peak', 'Main', 3456789, 2560, 1440, 0, 1),
(11, 7, 'annapurna_base_camp_sunrise.jpg', 'annapurna_base_camp_sunrise.jpg', 'Sunrise at Annapurna Base Camp', 'Golden mountain peaks at dawn', 'Main', 3234567, 2400, 1350, 0, 1),
(12, 8, 'chitwan_rhino.jpg', 'chitwan_rhino.jpg', 'One-horned rhinoceros in Chitwan', 'Endangered rhino in natural habitat', 'Main', 2876543, 2000, 1200, 0, 1),
(13, 9, 'phewa_lake_mountain_view.jpg', 'phewa_lake_mountain_view.jpg', 'Phewa Lake with Annapurna reflection', 'Perfect mountain reflection in lake', 'Main', 2654321, 1920, 1080, 0, 1),
(14, 13, 'lumbini_maya_devi.jpg', 'lumbini_maya_devi.jpg', 'Maya Devi Temple at Lumbini', 'Sacred birthplace of Buddha', 'Main', 2123456, 1800, 1200, 0, 1),
(15, 19, 'paragliding_pokhara_aerial.jpg', 'paragliding_pokhara_aerial.jpg', 'Paragliding over Pokhara valley', 'Bird\'s eye view while paragliding', 'Main', 2987654, 2200, 1400, 0, 1);

-- Insert Place Reviews
INSERT INTO `place_reviews` (`id`, `place_id`, `user_name`, `user_email`, `rating`, `title`, `review_text`, `visit_date`, `helpful_votes`, `status`) VALUES
(1, 1, 'Raj Sharma', 'raj.sharma@email.com', 5, 'Spiritual Experience', 'Visiting Pashupatinath Temple was incredibly moving. The evening aarti ceremony is particularly beautiful. The temple complex is well-maintained and the atmosphere is very peaceful despite the crowds.', '2024-03-15', 45, 'Approved'),
(2, 1, 'Sarah Johnson', 'sarah.j@email.com', 4, 'Must-visit in Kathmandu', 'Amazing temple with rich history. The architecture is stunning and you can feel the spiritual energy. Can get quite crowded during festivals, so plan accordingly.', '2024-02-28', 32, 'Approved'),
(3, 2, 'Tenzin Norbu', 'tenzin.n@email.com', 5, 'Sacred Buddhist Site', 'Boudhanath is truly magnificent. The size of the stupa is impressive and the surrounding monasteries add to the authentic experience. Best visited early morning or evening.', '2024-03-20', 38, 'Approved'),
(4, 6, 'Mike Chen', 'mike.chen@email.com', 5, 'Life-changing trek', 'The Everest Base Camp trek was the adventure of a lifetime. Challenging but absolutely worth it. The views are indescribable and the local Sherpa culture is fascinating.', '2024-04-10', 67, 'Approved'),
(5, 8, 'Lisa Thompson', 'lisa.t@email.com', 4, 'Wildlife Paradise', 'Chitwan National Park is amazing for wildlife viewing. Saw rhinos, elephants, and many bird species. The jungle safari was exciting and guides were knowledgeable.', '2024-01-25', 29, 'Approved'),
(6, 13, 'Amara Patel', 'amara.p@email.com', 5, 'Sacred and Peaceful', 'Lumbini is a place of incredible peace and spiritual significance. The gardens are beautiful and well-maintained. A must-visit for anyone interested in Buddhism or history.', '2024-02-14', 41, 'Approved'),
(7, 9, 'David Wilson', 'david.w@email.com', 4, 'Beautiful Lake', 'Phewa Lake is gorgeous with stunning mountain reflections. Great for boating and the lakeside area has good restaurants. Perfect for relaxing after trekking.', '2024-03-05', 25, 'Approved'),
(8, 19, 'Emma Rodriguez', 'emma.r@email.com', 5, 'Thrilling Experience', 'Paragliding in Pokhara was absolutely amazing! The views of the Himalayas and Phewa Lake from above are breathtaking. Highly professional pilots made it safe and enjoyable.', '2024-03-18', 33, 'Approved');

-- Insert Place Events
INSERT INTO `place_events` (`id`, `place_id`, `name`, `description`, `event_type`, `start_date`, `end_date`, `start_time`, `end_time`, `ticket_price`, `currency_code`, `contact_info`, `is_recurring`, `recurrence_pattern`, `status`) VALUES
(1, 1, 'Maha Shivaratri Festival', 'Grand celebration of Lord Shiva with thousands of pilgrims', 'Religious Festival', '2025-02-26', '2025-02-27', '04:00:00', '23:59:00', 0.00, 'NPR', '+977-1-4470309', 1, 'Annual', 'Upcoming'),
(2, 2, 'Buddha Jayanti Celebration', 'Birthday celebration of Lord Buddha with special prayers', 'Religious Festival', '2025-05-12', '2025-05-12', '05:00:00', '20:00:00', 0.00, 'NPR', 'info@boudhanath.org', 1, 'Annual', 'Upcoming'),
(3, 13, 'Buddha Purnima', 'Sacred celebration at Buddha\'s birthplace', 'Religious Festival', '2025-05-12', '2025-05-12', '04:00:00', '21:00:00', 0.00, 'NPR', 'info@lumbini.gov.np', 1, 'Annual', 'Upcoming'),
(4, 5, 'Bisket Jatra', 'Traditional New Year festival in Bhaktapur', 'Cultural Festival', '2025-04-13', '2025-04-21', '08:00:00', '22:00:00', 0.00, 'NPR', 'Bhaktapur Municipality', 1, 'Annual', 'Upcoming'),
(5, 8, 'World Wildlife Day', 'Special wildlife conservation awareness programs', 'Educational', '2025-03-03', '2025-03-03', '09:00:00', '17:00:00', 500.00, 'NPR', '+977-56-580057', 1, 'Annual', 'Upcoming'),
(6, 19, 'Pokhara International Paragliding Championship', 'International paragliding competition', 'Sports', '2025-11-01', '2025-11-07', '08:00:00', '18:00:00', 2000.00, 'NPR', 'paragliding@pokhara.com', 1, 'Biennial', 'Upcoming');

-- Insert Place Tips
INSERT INTO `place_tips` (`id`, `place_id`, `tip_type`, `title`, `content`, `author`, `is_verified`, `helpful_votes`) VALUES
(1, 1, 'General', 'Best Time to Visit', 'Visit early morning (5-7 AM) or evening (6-8 PM) to avoid crowds and experience the beautiful aarti ceremony.', 'Local Guide Ram', 1, 34),
(2, 1, 'Photography', 'Photography Rules', 'Photography is allowed in the outer courtyard but not inside the main temple. Respect local customs and ask permission before photographing people.', 'Travel Blogger Sita', 1, 28),
(3, 6, 'Safety', 'Altitude Preparation', 'Spend at least 2-3 days in Namche Bazaar for acclimatization. Carry altitude sickness medication and inform your guide of any symptoms.', 'Experienced Sherpa Guide', 1, 67),
(4, 6, 'Budget', 'Trek Cost Planning', 'Budget around $1200-2000 USD for the complete trek including permits, guides, porters, and accommodation. Book through registered agencies only.', 'Trekking Expert', 1, 45),
(5, 8, 'Transportation', 'Getting to Chitwan', 'Tourist buses from Kathmandu take 5-6 hours. Private vehicles are faster but more expensive. Domestic flights to Bharatpur are also available.', 'Travel Agent', 1, 23),
(6, 8, 'General', 'Safari Timing', 'Early morning (6-9 AM) and late afternoon (3-6 PM) safaris have the best wildlife viewing opportunities when animals are most active.', 'Wildlife Expert', 1, 41),
(7, 19, 'Safety', 'Weather Conditions', 'Paragliding depends on weather conditions. Book for multiple days to account for possible cancellations due to wind or clouds.', 'Paragliding Instructor', 1, 29),
(8, 13, 'Local Culture', 'Dress Code', 'Dress modestly when visiting Lumbini. Cover shoulders and legs, remove shoes before entering temples, and maintain silence in meditation areas.', 'Buddhist Monk', 1, 38),
(9, 9, 'Transportation', 'Getting Around Pokhara', 'Rent a bicycle or scooter to explore around Phewa Lake. Boats are available for lake crossing to reach Tal Barahi Temple on the island.', 'Local Resident', 1, 19),
(10, 2, 'Local Culture', 'Kora (Circumambulation)', 'Walk clockwise around the stupa while spinning prayer wheels and chanting. Join locals in this meditative practice, especially during sunrise and sunset.', 'Tibetan Guide', 1, 32);

-- Insert Place Weather Data (Monthly averages for key locations)
INSERT INTO `place_weather` (`id`, `place_id`, `month`, `avg_temp_high`, `avg_temp_low`, `avg_precipitation`, `avg_humidity`, `description`) VALUES
-- Kathmandu (Places 1,3,4,17,20)
(1, 1, 1, 18.5, 2.1, 15.2, 68, 'Cool and dry with clear skies, perfect for sightseeing'),
(2, 1, 2, 21.2, 4.8, 17.8, 65, 'Pleasant weather with occasional morning fog'),
(3, 1, 3, 25.1, 8.9, 22.4, 62, 'Warm days, cool nights, excellent for outdoor activities'),
(4, 1, 4, 28.3, 13.2, 58.7, 68, 'Pre-monsoon warmth with occasional light showers'),
(5, 1, 5, 29.8, 17.6, 119.3, 72, 'Hot and humid with increasing rainfall'),
(6, 1, 6, 29.2, 20.8, 145.6, 78, 'Monsoon season begins, heavy afternoon rains'),
(7, 1, 7, 28.1, 21.3, 364.2, 83, 'Peak monsoon, frequent heavy rains'),
(8, 1, 8, 28.7, 21.1, 345.8, 84, 'Continued monsoon, lush green landscapes'),
(9, 1, 9, 28.2, 19.8, 195.4, 79, 'Late monsoon, decreasing rainfall'),
(10, 1, 10, 26.4, 14.2, 45.3, 73, 'Post-monsoon clarity, excellent visibility'),
(11, 1, 11, 22.8, 8.7, 8.9, 70, 'Clear skies, crisp air, perfect for mountain views'),
(12, 1, 12, 19.2, 3.8, 12.4, 69, 'Cool and dry, ideal for exploring heritage sites'),

-- Pokhara (Places 9,10,19)
(13, 9, 1, 19.8, 6.2, 12.8, 65, 'Clear mountain views, perfect for photography'),
(14, 9, 2, 22.5, 8.9, 18.3, 62, 'Excellent weather for trekking and outdoor activities'),
(15, 9, 3, 26.8, 12.4, 35.6, 59, 'Warm and pleasant, ideal for paragliding'),
(16, 9, 4, 29.1, 16.7, 78.9, 64, 'Pre-monsoon warmth, good for lake activities'),
(17, 9, 5, 30.2, 19.8, 156.7, 69, 'Hot with increasing humidity and rainfall'),
(18, 9, 6, 29.8, 22.1, 198.4, 75, 'Monsoon begins, afternoon thunderstorms'),
(19, 9, 7, 28.9, 22.8, 412.3, 81, 'Heavy monsoon rains, limited outdoor activities'),
(20, 9, 8, 29.1, 22.5, 389.6, 82, 'Peak monsoon season, very lush surroundings'),
(21, 9, 9, 28.7, 21.2, 234.5, 78, 'Monsoon tapering off, improving weather'),
(22, 9, 10, 27.3, 16.8, 67.3, 71, 'Post-monsoon clarity, stunning mountain views'),
(23, 9, 11, 24.1, 11.5, 15.2, 68, 'Crystal clear skies, perfect for all activities'),
(24, 9, 12, 20.6, 7.8, 9.7, 66, 'Cool and clear, excellent for trekking'),

-- Everest Base Camp region (Place 6)
(25, 6, 1, -5.2, -15.8, 8.4, 45, 'Very cold but clear skies, limited trekking season'),
(26, 6, 2, -3.1, -14.2, 12.6, 48, 'Cold with occasional snow, experienced trekkers only'),
(27, 6, 3, 2.8, -8.9, 23.7, 52, 'Pre-monsoon trekking season begins, mild weather'),
(28, 6, 4, 7.2, -4.1, 45.8, 58, 'Excellent trekking weather, clear mountain views'),
(29, 6, 5, 10.8, 1.3, 89.2, 65, 'Peak trekking season, warm days, cold nights'),
(30, 6, 6, 12.1, 4.7, 123.5, 72, 'Monsoon approaches, cloudy conditions increase'),
(31, 6, 7, 11.8, 6.2, 187.3, 78, 'Monsoon season, poor visibility, not recommended'),
(32, 6, 8, 11.5, 5.9, 176.8, 79, 'Continued monsoon, trails muddy and dangerous'),
(33, 6, 9, 9.7, 2.8, 98.4, 73, 'Post-monsoon season begins, improving conditions'),
(34, 6, 10, 6.3, -2.1, 34.7, 62, 'Excellent trekking weather returns, clear views'),
(35, 6, 11, 1.8, -7.4, 15.3, 55, 'Peak autumn season, crystal clear mountain views'),
(36, 6, 12, -2.6, -12.1, 9.8, 48, 'Cold but clear, experienced winter trekkers only'),

-- Lumbini (Place 13)
(37, 13, 1, 22.4, 8.9, 18.7, 64, 'Pleasant pilgrimage weather, clear skies'),
(38, 13, 2, 25.8, 11.7, 23.4, 61, 'Warm and comfortable for outdoor meditation'),
(39, 13, 3, 30.2, 16.3, 28.9, 58, 'Warm days, ideal for exploring monastery grounds'),
(40, 13, 4, 34.1, 21.8, 45.6, 62, 'Hot weather begins, early morning visits recommended'),
(41, 13, 5, 36.7, 25.4, 87.3, 67, 'Very hot and humid, carry water and sun protection'),
(42, 13, 6, 35.2, 27.1, 134.8, 73, 'Monsoon onset, afternoon rains provide relief'),
(43, 13, 7, 32.8, 26.9, 298.7, 82, 'Heavy monsoon, indoor meditation activities'),
(44, 13, 8, 33.1, 26.7, 276.4, 83, 'Continued monsoon, lush green monastery gardens'),
(45, 13, 9, 32.9, 25.3, 178.9, 79, 'Late monsoon, pleasant evenings for prayer'),
(46, 13, 10, 30.7, 20.8, 56.2, 71, 'Post-monsoon freshness, perfect pilgrimage weather'),
(47, 13, 11, 26.8, 15.1, 12.8, 67, 'Cool and pleasant, ideal for all activities'),
(48, 13, 12, 23.2, 10.4, 8.9, 65, 'Cool and dry, comfortable for long meditation sessions');

-- Insert Place Nearby Relationships
INSERT INTO `place_nearby` (`id`, `place_id`, `nearby_place_id`, `distance_km`, `travel_time_minutes`, `transportation_method`) VALUES
(1, 1, 2, 8.5, 25, 'Car/Taxi'),
(2, 1, 3, 6.2, 20, 'Car/Taxi'),
(3, 1, 4, 2.8, 10, 'Walking/Rickshaw'),
(4, 2, 1, 8.5, 25, 'Car/Taxi'),
(5, 2, 3, 12.3, 35, 'Car/Taxi'),
(6, 3, 1, 6.2, 20, 'Car/Taxi'),
(7, 3, 4, 4.1, 15, 'Walking/Rickshaw'),
(8, 4, 1, 2.8, 10, 'Walking/Rickshaw'),
(9, 4, 5, 278.5, 45, 'Domestic Flight'),
(10, 5, 4, 278.5, 45, 'Domestic Flight'),
(11, 9, 10, 12.4, 45, 'Car/Hiking'),
(12, 9, 19, 5.2, 20, 'Car/Taxi'),
(13, 10, 9, 12.4, 45, 'Car/Hiking'),
(14, 10, 19, 8.7, 30, 'Car/Taxi'),
(15, 17, 20, 1.8, 8, 'Walking'),
(16, 20, 17, 1.8, 8, 'Walking'),
(17, 6, 7, 85.6, 480, 'Trekking'),
(18, 7, 6, 85.6, 480, 'Trekking'),
(19, 15, 6, 45.3, 240, 'Trekking'),
(20, 15, 7, 32.8, 180, 'Trekking');

-- Insert Place SEO Data
INSERT INTO `place_seo` (`place_id`, `meta_title`, `meta_description`, `meta_keywords`, `og_title`, `og_description`, `og_image`, `canonical_url`, `schema_markup`) VALUES
(1, 'Pashupatinath Temple - Sacred Hindu Temple in Kathmandu, Nepal', 'Visit the sacred Pashupatinath Temple, one of the most important Hindu temples in Nepal. Experience spiritual ceremonies and ancient architecture in Kathmandu.', 'Pashupatinath Temple, Hindu temple, Kathmandu, Nepal, Lord Shiva, spiritual tourism', 'Pashupatinath Temple - Sacred Hindu Pilgrimage Site', 'Discover the spiritual essence of Nepal at Pashupatinath Temple, dedicated to Lord Shiva', 'pashupatinath_main.jpg', 'https://www.nepaltourism.com/places/pashupatinath-temple', '{"@context": "https://schema.org", "@type": "TouristAttraction", "name": "Pashupatinath Temple"}'),

(2, 'Boudhanath Stupa - UNESCO World Heritage Buddhist Site in Nepal', 'Explore Boudhanath Stupa, one of the largest Buddhist stupas in the world and a UNESCO World Heritage Site in Kathmandu, Nepal.', 'Boudhanath Stupa, Buddhist temple, UNESCO, Kathmandu, Tibet, prayer wheels, meditation', 'Boudhanath Stupa - Sacred Buddhist Monument', 'Experience the spiritual energy of the largest Buddhist stupa in Nepal', 'boudhanath_overview.jpg', 'https://www.nepaltourism.com/places/boudhanath-stupa', '{"@context": "https://schema.org", "@type": "TouristAttraction", "name": "Boudhanath Stupa"}'),

(6, 'Everest Base Camp Trek - Ultimate Himalayan Adventure in Nepal', 'Embark on the legendary Everest Base Camp trek. Experience the world\'s highest mountains, Sherpa culture, and the adventure of a lifetime in Nepal.', 'Everest Base Camp, trekking, Himalayas, adventure tourism, Sherpa, Nepal trekking, Mount Everest', 'Everest Base Camp Trek - World\'s Most Famous Trek', 'Challenge yourself with the ultimate trekking adventure to the base of Mount Everest', 'everest_base_camp_view.jpg', 'https://www.nepaltourism.com/places/everest-base-camp', '{"@context": "https://schema.org", "@type": "TouristAttraction", "name": "Everest Base Camp"}'),

(13, 'Lumbini - Sacred Birthplace of Lord Buddha in Nepal', 'Visit Lumbini, the birthplace of Lord Buddha and a UNESCO World Heritage Site. Experience Buddhist pilgrimage and ancient history in Nepal.', 'Lumbini, Buddha birthplace, Buddhist pilgrimage, UNESCO, Nepal, Maya Devi Temple, meditation', 'Lumbini - Sacred Birthplace of Buddha', 'Discover peace and enlightenment at the birthplace of Lord Buddha', 'lumbini_maya_devi.jpg', 'https://www.nepaltourism.com/places/lumbini', '{"@context": "https://schema.org", "@type": "TouristAttraction", "name": "Lumbini"}'),

(8, 'Chitwan National Park - Wildlife Safari Adventure in Nepal', 'Experience wildlife safari at Chitwan National Park, home to one-horned rhinos, tigers, and diverse wildlife. UNESCO World Heritage Site in Nepal.', 'Chitwan National Park, wildlife safari, rhinoceros, tiger, jungle safari, Nepal wildlife, UNESCO', 'Chitwan National Park - Premier Wildlife Destination', 'Encounter endangered wildlife in Nepal\'s premier national park', 'chitwan_rhino.jpg', 'https://www.nepaltourism.com/places/chitwan-national-park', '{"@context": "https://schema.org", "@type": "TouristAttraction", "name": "Chitwan National Park"}');

-- Insert Place Tag Relations (linking places with appropriate tags)
INSERT INTO `place_tag_relations` (`place_id`, `tag_id`) VALUES
-- Pashupatinath Temple
(1, 6), -- Cultural
(1, 8), -- Educational
(1, 10), -- Local Experience

-- Boudhanath Stupa
(2, 6), -- Cultural
(2, 7), -- Relaxing
(2, 8), -- Educational
(2, 10), -- Local Experience

-- Swayambhunath Temple
(3, 6), -- Cultural
(3, 3), -- Photography
(3, 8), -- Educational

-- Kathmandu Durbar Square
(4, 6), -- Cultural
(4, 8), -- Educational
(4, 3), -- Photography
(4, 10), -- Local Experience

-- Bhaktapur Durbar Square
(5, 6), -- Cultural
(5, 8), -- Educational
(5, 3), -- Photography
(5, 10), -- Local Experience

-- Everest Base Camp
(6, 5), -- Adventure
(6, 3), -- Photography
(6, 8), -- Educational

-- Annapurna Base Camp
(7, 5), -- Adventure
(7, 3), -- Photography

-- Chitwan National Park
(8, 1), -- Family Friendly
(8, 5), -- Adventure
(8, 8), -- Educational
(8, 3), -- Photography

-- Phewa Lake
(9, 1), -- Family Friendly
(9, 7), -- Relaxing
(9, 4), -- Romantic
(9, 3), -- Photography

-- Sarangkot
(10, 3), -- Photography
(10, 7), -- Relaxing
(10, 4), -- Romantic

-- Everest Skydiving
(11, 5), -- Adventure

-- Tilicho Lake Trek
(12, 5), -- Adventure
(12, 3), -- Photography

-- Lumbini
(13, 6), -- Cultural
(13, 7), -- Relaxing
(13, 8), -- Educational
(13, 10), -- Local Experience

-- Janaki Temple
(14, 6), -- Cultural
(14, 8), -- Educational
(14, 10), -- Local Experience

-- Langtang Valley Trek
(15, 5), -- Adventure
(15, 3), -- Photography

-- Ghorepani Poon Hill Trek
(16, 5), -- Adventure
(16, 1), -- Family Friendly
(16, 3), -- Photography

-- National Museum
(17, 8), -- Educational
(17, 6), -- Cultural
(17, 1), -- Family Friendly

-- Nyatapola Temple
(18, 6), -- Cultural
(18, 8), -- Educational
(18, 3), -- Photography

-- Paragliding in Pokhara
(19, 5), -- Adventure
(19, 3), -- Photography

-- Garden of Dreams
(20, 7), -- Relaxing
(20, 4), -- Romantic
(20, 3), -- Photography
(20, 1); -- Family Friendly

-- Insert additional sample countries data (for demo purposes)
INSERT INTO `countries` (`id`, `name`, `iso_code`, `iso3_code`, `continent`, `currency_code`, `phone_code`, `timezone_offset`) VALUES
(5, 'Tibet Autonomous Region', 'CN', 'CHN', 'Asia', 'CNY', '+86', '+08:00'),
(6, 'Myanmar', 'MM', 'MMR', 'Asia', 'MMK', '+95', '+06:30'),
(7, 'Bangladesh', 'BD', 'BGD', 'Asia', 'BDT', '+880', '+06:00'),
(8, 'Pakistan', 'PK', 'PAK', 'Asia', 'PKR', '+92', '+05:00'),
(9, 'Sri Lanka', 'LK', 'LKA', 'Asia', 'LKR', '+94', '+05:30'),
(10, 'Thailand', 'TH', 'THA', 'Asia', 'THB', '+66', '+07:00');

COMMIT;

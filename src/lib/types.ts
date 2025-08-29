// API Response Types

export interface PaginationInfo {
  page: number;
  per_page: number;
  total: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationInfo;
}

// Specific API Response Types (matching actual backend responses)
export interface GuideServicesResponse {
  guides: GuideService[];
  pagination: PaginationInfo;
  filters_applied?: any;
}

export interface LocalServicesResponse {
  services: LocalService[];
  pagination: PaginationInfo;
  filters_applied?: any;
}

export interface AccommodationsResponse {
  accommodations: Accommodation[];
  pagination: PaginationInfo;
  filters_applied?: any;
}

// Location Types
export interface Country {
  id: number;
  name: string;
  iso_code: string;
  iso3_code: string;
  continent: string;
  currency_code?: string;
  phone_code?: string;
  timezone_offset?: string;
  created_at: string;
  updated_at: string;
  states_count?: number;
  cities_count?: number;
  places_count?: number;
}

export interface State {
  id: number;
  country_id: number;
  name: string;
  code?: string;
  created_at: string;
  updated_at: string;
  country_name?: string;
  cities_count?: number;
  places_count?: number;
}

export interface City {
  id: number;
  state_id?: number;
  country_id: number;
  name: string;
  latitude?: number;
  longitude?: number;
  population?: number;
  elevation_meters?: number;
  timezone?: string;
  created_at: string;
  updated_at: string;
  country_name?: string;
  state_name?: string;
  places_count?: number;
}

// Category Types
export interface PlaceCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  parent_id?: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  parent_name?: string;
  children_count?: number;
  places_count?: number;
  children?: PlaceCategory[];
}

// Tag Types
export interface PlaceTag {
  id: number;
  name: string;
  slug: string;
  color?: string;
  created_at: string;
  places_count?: number;
}

// Image Types
export interface PlaceImage {
  id: number;
  place_id: number;
  filename: string;
  original_filename?: string;
  alt_text?: string;
  caption?: string;
  image_type: 'Main' | 'Gallery' | 'Thumbnail' | 'Map';
  file_size?: number;
  width?: number;
  height?: number;
  sort_order: number;
  is_primary: boolean;
  url: string;
  created_at: string;
}

// Review Types
export interface PlaceReview {
  id: number;
  place_id: number;
  user_name?: string;
  user_email?: string;
  rating: number;
  title?: string;
  review_text?: string;
  visit_date?: string;
  helpful_votes: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  created_at: string;
  updated_at: string;
}

export interface ReviewStats {
  place_id: number;
  average_rating: number;
  total_reviews: number;
  rating_distribution: Record<string, number>;
}

// Weather Types
export interface PlaceWeather {
  id: number;
  place_id: number;
  month: number;
  avg_temp_high?: number;
  avg_temp_low?: number;
  avg_precipitation?: number;
  avg_humidity?: number;
  description?: string;
}

// Event Types
export interface PlaceEvent {
  id: number;
  place_id: number;
  name: string;
  description?: string;
  event_type?: string;
  start_date: string;
  end_date?: string;
  start_time?: string;
  end_time?: string;
  ticket_price?: number;
  currency_code: string;
  contact_info?: string;
  is_recurring: boolean;
  recurrence_pattern?: string;
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
  created_at: string;
  updated_at: string;
}

// Tip Types
export interface PlaceTip {
  id: number;
  place_id: number;
  tip_type: 'General' | 'Transportation' | 'Photography' | 'Safety' | 'Budget' | 'Local Culture';
  title?: string;
  content: string;
  author?: string;
  is_verified: boolean;
  helpful_votes: number;
  created_at: string;
  updated_at: string;
}

export interface PlaceVideo {
  id: number;
  place_id: number;
  video_title: string;
  video_url: string;
  video_type: 'Documentary' | 'Tour' | 'Adventure' | 'Wildlife' | 'Cultural' | 'Spiritual' | 'Nature';
  duration_seconds?: number;
  description?: string;
  thumbnail_url?: string;
  is_featured: boolean;
  view_count: number;
  created_at: string;
}

// Main Place Type
export interface Place {
  id: number;
  name: string;
  slug: string;
  short_description?: string;
  full_description?: string;
  category_id?: number;
  city_id?: number;
  state_id?: number;
  country_id: number;
  address?: string;
  latitude?: number;
  longitude?: number;
  altitude_meters?: number;
  phone?: string;
  email?: string;
  website?: string;
  opening_hours?: Record<string, any>;
  best_time_to_visit?: string;
  estimated_duration?: string;
  difficulty_level: 'Easy' | 'Moderate' | 'Challenging' | 'Expert';
  entry_fee?: number;
  currency_code: string;
  is_free: boolean;
  image_url?: string;
  average_rating: number;
  total_reviews: number;
  popularity_score: number;
  view_count: number;
  has_parking: boolean;
  has_restrooms: boolean;
  has_restaurant: boolean;
  has_gift_shop: boolean;
  is_wheelchair_accessible: boolean;
  allows_pets: boolean;
  has_wifi: boolean;
  has_guided_tours: boolean;
  status: 'Draft' | 'Published' | 'Archived';
  featured: boolean;
  verified: boolean;
  created_at: string;
  updated_at: string;
  
  // Relations
  category_name?: string;
  city_name?: string;
  state_name?: string;
  country_name?: string;
  images_count?: number;
  reviews_count?: number;
  events_count?: number;
  tips_count?: number;
  primary_image?: PlaceImage;
  tags?: PlaceTag[];
  amenities?: string[];
  images?: PlaceImage[];
  reviews?: PlaceReview[];
  weather?: PlaceWeather[];
  upcoming_events?: PlaceEvent[];
  tips?: PlaceTip[];
  videos?: PlaceVideo[];
  distance_km?: number; // For nearby searches
}

// Search Types
export interface SearchFilters {
  category_id?: number;
  country_id?: number;
  state_id?: number;
  city_id?: number;
  featured?: boolean;
  difficulty?: string;
  min_rating?: number;
  sort?: 'popularity' | 'rating' | 'name' | 'newest';
  page?: number;
  per_page?: number;
}

export interface SearchResults {
  query?: string;
  results?: {
    places: Place[];
    countries: Country[];
    categories: PlaceCategory[];
  };
  total_results?: number;
}

// Dashboard Types
export interface DashboardStats {
  totals: {
    places: number;
    countries: number;
    categories: number;
    reviews: number;
  };
  popular_places: Place[];
  places_by_category: { category: string; count: number }[];
  places_by_country: { country: string; count: number }[];
}

// API Request Types
export interface CreatePlaceRequest {
  name: string;
  slug: string;
  short_description?: string;
  full_description?: string;
  category_id?: number;
  city_id?: number;
  state_id?: number;
  country_id: number;
  address?: string;
  latitude?: number;
  longitude?: number;
  altitude_meters?: number;
  phone?: string;
  email?: string;
  website?: string;
  opening_hours?: Record<string, any>;
  best_time_to_visit?: string;
  estimated_duration?: string;
  difficulty_level?: 'Easy' | 'Moderate' | 'Challenging' | 'Expert';
  entry_fee?: number;
  currency_code?: string;
  is_free?: boolean;
  has_parking?: boolean;
  has_restrooms?: boolean;
  has_restaurant?: boolean;
  has_gift_shop?: boolean;
  is_wheelchair_accessible?: boolean;
  allows_pets?: boolean;
  has_wifi?: boolean;
  has_guided_tours?: boolean;
  status?: 'Draft' | 'Published' | 'Archived';
  featured?: boolean;
}

export interface CreateReviewRequest {
  place_id: number;
  user_name?: string;
  user_email?: string;
  rating: number;
  title?: string;
  review_text?: string;
  visit_date?: string;
}

// Service Provider System Types
export interface ServiceProvider {
  id: number;
  business_name: string;
  owner_name: string;
  email: string;
  phone?: string;
  business_type: 'Accommodation' | 'Local Service' | 'Guide Service' | 'Restaurant' | 'Transportation' | 'Equipment Rental';
  license_number?: string;
  description?: string;
  address?: string;
  city_id?: number;
  state_id?: number;
  country_id: number;
  latitude?: number;
  longitude?: number;
  website?: string;
  social_media?: Record<string, string>;
  verification_status: 'Pending' | 'Verified' | 'Rejected';
  is_active: boolean;
  average_rating: number;
  total_reviews: number;
  total_bookings: number;
  created_at: string;
  updated_at: string;
  accommodations_count?: number;
  services_count?: number;
  guides_count?: number;
}

export interface Accommodation {
  id: number;
  provider_id: number;
  name: string;
  slug: string;
  accommodation_type: 'Hotel' | 'Guesthouse' | 'Lodge' | 'Resort' | 'Homestay' | 'Hostel' | 'Camping';
  description: string;
  short_description?: string;
  address?: string;
  city_id?: number;
  state_id?: number;
  country_id: number;
  latitude?: number;
  longitude?: number;
  price_per_night?: number;
  currency_code: string;
  price_range: 'Budget' | 'Mid-range' | 'Luxury';
  total_rooms?: number;
  max_guests?: number;
  amenities?: string[];
  has_wifi: boolean;
  has_parking: boolean;
  has_restaurant: boolean;
  has_room_service: boolean;
  has_laundry: boolean;
  has_ac: boolean;
  has_hot_water: boolean;
  pet_friendly: boolean;
  has_generator: boolean;
  average_rating: number;
  total_reviews: number;
  total_bookings: number;
  is_active: boolean;
  is_featured: boolean;
  verification_status: 'Pending' | 'Verified' | 'Rejected';
  phone?: string;
  email?: string;
  website?: string;
  created_at: string;
  updated_at: string;
  provider_name?: string;
  connected_places_count?: number;
  connected_places?: Array<{
    place_id: number;
    place_name: string;
    distance_km?: number;
  }>;
}

export interface LocalService {
  id: number;
  provider_id: number;
  name: string;
  slug: string;
  service_type: 'Tour Package' | 'Transportation' | 'Equipment Rental' | 'Food Service' | 'Shopping' | 'Photography' | 'Cultural Experience' | 'Adventure Activity';
  category?: string;
  description: string;
  short_description?: string;
  base_price?: number;
  currency_code: string;
  pricing_type: 'Per Person' | 'Per Group' | 'Per Day' | 'Per Hour' | 'Fixed';
  price_range: 'Budget' | 'Mid-range' | 'Premium';
  duration_hours?: number;
  max_capacity?: number;
  min_advance_booking?: number;
  cancellation_policy?: string;
  service_area?: string[];
  location?: string;
  features?: string[];
  availability_status?: 'Available' | 'Limited' | 'Booked' | 'Unavailable';
  pickup_available: boolean;
  pickup_locations?: string[];
  inclusions?: string[];
  exclusions?: string[];
  requirements?: string[];
  equipment_type?: string;
  equipment_condition?: 'New' | 'Excellent' | 'Good' | 'Fair';
  brand?: string;
  available_days?: string[];
  seasonal_availability?: string[];
  average_rating: number;
  total_reviews: number;
  total_bookings: number;
  is_active: boolean;
  is_featured: boolean;
  verification_status: 'Pending' | 'Verified' | 'Rejected';
  contact_person?: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
  safety_certifications?: string[];
  insurance_covered: boolean;
  created_at: string;
  updated_at: string;
  provider_name?: string;
  connected_places_count?: number;
  connected_places?: Array<{
    place_id: number;
    place_name: string;
    relevance: number;
  }>;
}

export interface GuideService {
  id: number;
  provider_id: number;
  guide_name: string;
  slug: string;
  guide_type: 'Trekking Guide' | 'Cultural Guide' | 'Wildlife Guide' | 'Mountain Guide' | 'City Guide' | 'Adventure Guide' | 'Photography Guide';
  age?: number;
  gender: 'Male' | 'Female' | 'Other';
  photo_url?: string;
  bio: string;
  experience_years?: number;
  languages?: Array<{
    language: string;
    proficiency: string;
  }>;
  specializations?: string[];
  expertise_areas?: string[];
  certifications?: string[];
  license_number?: string;
  first_aid_certified: boolean;
  daily_rate?: number;
  hourly_rate?: number;
  currency_code: string;
  pricing_notes?: string;
  available_days?: string[];
  seasonal_availability?: string[];
  advance_booking_required: number;
  max_group_size: number;
  equipment_provided?: string[];
  transportation_provided: boolean;
  accommodation_arranged: boolean;
  meal_arrangement: boolean;
  base_location?: string;
  service_areas?: string[];
  emergency_training: boolean;
  rescue_experience: boolean;
  insurance_coverage: boolean;
  average_rating: number;
  total_reviews: number;
  total_trips: number;
  success_rate: number;
  is_active: boolean;
  is_featured: boolean;
  verification_status: 'Pending' | 'Verified' | 'Rejected';
  availability_status: 'Available' | 'Busy' | 'On Trip' | 'Unavailable';
  phone?: string;
  email?: string;
  whatsapp?: string;
  social_media?: Record<string, string>;
  created_at: string;
  updated_at: string;
  provider_name?: string;
  expertise_places_count?: number;
  expertise_places?: Array<{
    place_id: number;
    place_name: string;
    expertise_level: string;
    times_guided: number;
  }>;
}

export interface ServiceBooking {
  id: number;
  booking_number: string;
  service_type: 'Accommodation' | 'Local Service' | 'Guide Service' | 'Place Entry';
  service_id: number;
  provider_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  customer_country?: string;
  group_size: number;
  special_requests?: string;
  check_in_date: string;
  check_out_date?: string;
  booking_duration_days: number;
  base_price: number;
  additional_charges: number;
  discount_amount: number;
  total_amount: number;
  currency_code: string;
  payment_status: 'Pending' | 'Partial' | 'Paid' | 'Refunded' | 'Failed';
  payment_method?: string;
  advance_paid: number;
  balance_due: number;
  payment_reference?: string;
  booking_status: 'Confirmed' | 'Pending' | 'Cancelled' | 'Completed' | 'No Show';
  confirmation_code?: string;
  customer_notes?: string;
  provider_notes?: string;
  internal_notes?: string;
  booking_date: string;
  confirmed_at?: string;
  cancelled_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
  provider_name?: string;
  provider_phone?: string;
  provider_email?: string;
}
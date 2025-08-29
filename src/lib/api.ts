import { 
  Country, State, City, Place, PlaceCategory, PlaceReview, PlaceImage,
  PlaceTag, PlaceWeather, PlaceEvent, PlaceTip, SearchResults, DashboardStats,
  ReviewStats, SearchFilters, PaginatedResponse, CreatePlaceRequest, 
  CreateReviewRequest, ApiResponse, ServiceProvider, Accommodation, 
  LocalService, GuideService, ServiceBooking, GuideServicesResponse,
  LocalServicesResponse, AccommodationsResponse
} from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    try {
      console.log('=== API Request Debug ===');
      console.log('URL:', url);
      console.log('Config:', config);
      
      const response = await fetch(url, config);
      const data = await response.json();

      console.log('Response status:', response.status);
      console.log('Response data:', data);

      if (!response.ok) {
        throw new ApiError(response.status, data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  private buildQueryString(params: Record<string, any>): string {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(item => queryParams.append(key, item.toString()));
        } else {
          queryParams.append(key, value.toString());
        }
      }
    });
    
    return queryParams.toString();
  }

  // Countries API
  async getCountries(params?: { 
    page?: number; 
    per_page?: number; 
    search?: string; 
  }): Promise<{ countries: Country[]; pagination: any }> {
    const query = params ? `?${this.buildQueryString(params)}` : '';
    return this.request(`/countries${query}`);
  }

  async getCountry(id: number): Promise<Country> {
    return this.request(`/countries/${id}`);
  }

  async createCountry(data: {
    name: string;
    code: string;
    continent?: string;
    currency?: string;
    language?: string;
    timezone_offset?: string;
  }): Promise<Country> {
    return this.request(`/countries`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getStates(countryId: number, params?: { 
    page?: number; 
    per_page?: number; 
  }): Promise<{ states: State[]; country: Country; pagination: any }> {
    const query = params ? `?${this.buildQueryString(params)}` : '';
    return this.request(`/countries/${countryId}/states${query}`);
  }

  async getCities(countryId: number, params?: { 
    page?: number; 
    per_page?: number; 
    state_id?: number; 
  }): Promise<{ cities: City[]; country: Country; pagination: any }> {
    const query = params ? `?${this.buildQueryString(params)}` : '';
    return this.request(`/countries/${countryId}/cities${query}`);
  }

  // Categories API
  async getCategories(params?: { 
    include_inactive?: boolean; 
    parent_id?: number; 
  }): Promise<PlaceCategory[]> {
    const query = params ? `?${this.buildQueryString(params)}` : '';
    return this.request(`/categories${query}`);
  }

  async getCategory(id: number): Promise<PlaceCategory> {
    return this.request(`/categories/${id}`);
  }

  async getCategoryTree(): Promise<PlaceCategory[]> {
    return this.request('/categories/tree');
  }

  // Places API
  async getPlaces(filters?: SearchFilters): Promise<{ 
    places: Place[]; 
    pagination: any; 
  }> {
    const query = filters ? `?${this.buildQueryString(filters)}` : '';
    return this.request(`/places${query}`);
  }

  async getFeaturedPlaces(limit = 10): Promise<Place[]> {
    const response = await this.request<{ places: Place[]; pagination: any }>(`/places?featured=true&per_page=${limit}`);
    return response.places || [];
  }

  async getPlace(slug: string): Promise<Place> {
    return this.request(`/places/${slug}`);
  }

  async getPlaceBySlug(slug: string): Promise<Place> {
    return this.request(`/places/${slug}`);
  }

  async getPlaceById(id: number): Promise<Place> {
    return this.request(`/places/id/${id}`);
  }

  async createPlace(data: CreatePlaceRequest): Promise<Place> {
    return this.request('/places', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePlace(id: number, data: Partial<CreatePlaceRequest>): Promise<Place> {
    return this.request(`/places/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePlace(id: number): Promise<void> {
    return this.request(`/places/${id}`, {
      method: 'DELETE',
    });
  }

  // Place Images API
  async getPlaceImages(placeId: number): Promise<PlaceImage[]> {
    return this.request(`/places/${placeId}/images`);
  }

  async uploadPlaceImage(placeId: number, formData: FormData): Promise<PlaceImage> {
    return this.request(`/places/${placeId}/images`, {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  }

  // Reviews API
  async getPlaceReviews(placeId: number, params?: {
    page?: number;
    per_page?: number;
    status?: string;
  }): Promise<{ reviews: PlaceReview[]; pagination: any }> {
    const query = params ? `?${this.buildQueryString(params)}` : '';
    return this.request(`/places/${placeId}/reviews${query}`);
  }

  async createReview(placeId: number, data: CreateReviewRequest): Promise<PlaceReview> {
    return this.request(`/places/${placeId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getReviewStats(placeId: number): Promise<ReviewStats> {
    return this.request(`/places/${placeId}/reviews/stats`);
  }

  // Weather API
  async getPlaceWeather(placeId: number): Promise<PlaceWeather[]> {
    return this.request(`/places/${placeId}/weather`);
  }

  // Events API
  async getPlaceEvents(placeId: number, params?: {
    start_date?: string;
    end_date?: string;
    status?: string;
  }): Promise<PlaceEvent[]> {
    const query = params ? `?${this.buildQueryString(params)}` : '';
    return this.request(`/places/${placeId}/events${query}`);
  }

  // Tips API
  async getPlaceTips(placeId: number): Promise<PlaceTip[]> {
    return this.request(`/places/${placeId}/tips`);
  }

  // Videos API
  async getPlaceVideos(placeId: number, options: { featured?: boolean; limit?: number } = {}): Promise<any> {
    const params = new URLSearchParams();
    if (options.featured !== undefined) params.append('featured', options.featured.toString());
    if (options.limit !== undefined) params.append('limit', options.limit.toString());
    
    const query = params.toString();
    const endpoint = `/places/${placeId}/videos${query ? '?' + query : ''}`;
    
    return this.request<any>(endpoint);
  }

  async incrementVideoView(videoId: number): Promise<any> {
    return this.request<any>(`/places/videos/${videoId}/view`, {
      method: 'POST'
    });
  }

  async getFeaturedVideos(limit: number = 10): Promise<any> {
    return this.request<any>(`/places/videos/featured?limit=${limit}`);
  }

  // Search API
  async globalSearch(query: string): Promise<SearchResults> {
    return this.request(`/search?q=${encodeURIComponent(query)}`);
  }

  // Dashboard API
  async getDashboardStats(): Promise<DashboardStats> {
    return this.request('/dashboard/stats');
  }

  // ========================================
  // SERVICE PROVIDER METHODS
  // ========================================

  /**
   * Get accommodations with filters
   */
  async getAccommodations(filters?: {
    accommodation_type?: string;
    city_id?: number;
    price_range?: string;
    min_rating?: number;
    max_price?: number;
    amenities?: string[];
    page?: number;
    per_page?: number;
    sort_by?: string;
  }): Promise<AccommodationsResponse> {
    const query = filters ? `?${this.buildQueryString(filters)}` : '';
    return this.request(`/accommodations/${query}`);
  }

  /**
   * Get single accommodation by ID
   */
  async getAccommodation(id: number): Promise<Accommodation> {
    return this.request(`/accommodations/${id}`);
  }

  /**
   * Get single accommodation by slug
   */
  async getAccommodationBySlug(slug: string): Promise<Accommodation> {
    return this.request(`/accommodations/slug/${slug}`);
  }

  /**
   * Get accommodations near a place
   */
  async getAccommodationsNearPlace(placeId: number, maxDistance = 50, limit = 10): Promise<{
    accommodations: Accommodation[];
    place: Place;
    total_found: number;
  }> {
    return this.request(`/accommodations/near-place/${placeId}?max_distance=${maxDistance}&limit=${limit}`);
  }

  /**
   * Get accommodation by ID
   */
  async getAccommodationById(id: number): Promise<Accommodation> {
    return this.request(`/accommodations/id/${id}`);
  }

  /**
   * Get local services with filters
   */
  async getLocalServices(filters?: {
    service_type?: string;
    city_id?: number;
    price_range?: string;
    min_rating?: number;
    max_price?: number;
    page?: number;
    per_page?: number;
    sort_by?: string;
  }): Promise<LocalServicesResponse> {
    const query = filters ? `?${this.buildQueryString(filters)}` : '';
    return this.request(`/services/${query}`);
  }

  /**
   * Get single local service by ID
   */
  async getLocalService(id: number): Promise<LocalService> {
    return this.request(`/services/${id}`);
  }

  /**
   * Get single local service by slug
   */
  async getLocalServiceBySlug(slug: string): Promise<LocalService> {
    return this.request(`/services/slug/${slug}`);
  }

  /**
   * Get local services for a place
   */
  async getLocalServicesForPlace(placeId: number, serviceType?: string, limit = 10): Promise<{
    services: LocalService[];
    place: Place;
    total_found: number;
  }> {
    const params: any = { limit };
    if (serviceType) params.service_type = serviceType;
    const query = this.buildQueryString(params);
    return this.request(`/services/for-place/${placeId}?${query}`);
  }

  /**
   * Get local service by ID
   */
  async getLocalServiceById(id: number): Promise<LocalService> {
    return this.request(`/services/id/${id}`);
  }

  /**
   * Get guide services with filters
   */
  async getGuideServices(filters?: {
    guide_type?: string;
    city_id?: number;
    min_rating?: number;
    max_daily_rate?: number;
    specializations?: string[];
    languages?: string[];
    experience_years?: number;
    page?: number;
    per_page?: number;
    sort_by?: string;
  }): Promise<GuideServicesResponse> {
    const query = filters ? `?${this.buildQueryString(filters)}` : '';
    return this.request(`/guides/${query}`);
  }

  /**
   * Get single guide service by ID
   */
  async getGuideService(id: number): Promise<GuideService> {
    return this.request(`/guides/${id}`);
  }

  /**
   * Get single guide service by slug
   */
  async getGuideServiceBySlug(slug: string): Promise<GuideService> {
    return this.request(`/guides/slug/${slug}`);
  }

  /**
   * Get guide services for a place
   */
  async getGuideServicesForPlace(placeId: number, guideType?: string, limit = 10): Promise<{
    guides: GuideService[];
    place: Place;
    total_found: number;
  }> {
    const params: any = { limit };
    if (guideType) params.guide_type = guideType;
    const query = this.buildQueryString(params);
    return this.request(`/guides/for-place/${placeId}?${query}`);
  }

  /**
   * Get guide service by ID
   */
  async getGuideServiceById(id: number): Promise<GuideService> {
    return this.request(`/guides/id/${id}`);
  }

  /**
   * Get service providers with filters
   */
  async getServiceProviders(filters?: {
    business_type?: string;
    city_id?: number;
    verification_status?: string;
    min_rating?: number;
    page?: number;
    per_page?: number;
    sort_by?: string;
  }): Promise<{
    providers: ServiceProvider[];
    pagination: {
      page: number;
      pages: number;
      per_page: number;
      total: number;
      has_next: boolean;
      has_prev: boolean;
    };
  }> {
    const query = filters ? `?${this.buildQueryString(filters)}` : '';
    return this.request(`/service-providers/${query}`);
  }

  /**
   * Get single service provider by ID
   */
  async getServiceProvider(id: number): Promise<ServiceProvider> {
    return this.request(`/service-providers/${id}`);
  }

  // ========================================
  // BOOKING METHODS
  // ========================================

  /**
   * Create a new booking
   */
  async createBooking(bookingData: {
    booking_type: 'accommodation' | 'local_service' | 'guide_service';
    service_id: number;
    place_id?: number;
    guest_count: number;
    check_in_date: string;
    check_out_date?: string;
    duration_days?: number;
    contact_name: string;
    contact_email: string;
    contact_phone?: string;
    special_requests?: string;
  }): Promise<{
    message: string;
    booking: ServiceBooking;
  }> {
    return this.request('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }

  /**
   * Get booking by ID
   */
  async getBooking(id: number): Promise<ServiceBooking> {
    return this.request(`/bookings/${id}`);
  }

  /**
   * Update booking status
   */
  async updateBookingStatus(id: number, status: string): Promise<{
    message: string;
    booking: ServiceBooking;
  }> {
    return this.request(`/bookings/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  /**
   * Cancel booking
   */
  async cancelBooking(id: number): Promise<{
    message: string;
    booking: ServiceBooking;
  }> {
    return this.request(`/bookings/${id}/cancel`, {
      method: 'POST',
    });
  }

  /**
   * Get bookings with filters
   */
  async getBookings(filters?: {
    booking_type?: string;
    status?: string;
    provider_id?: number;
    start_date?: string;
    end_date?: string;
    page?: number;
    per_page?: number;
  }): Promise<{
    bookings: ServiceBooking[];
    pagination: {
      page: number;
      pages: number;
      per_page: number;
      total: number;
      has_next: boolean;
      has_prev: boolean;
    };
  }> {
    const query = filters ? `?${this.buildQueryString(filters)}` : '';
    return this.request(`/bookings${query}`);
  }

  // ========================================
  // USER AUTHENTICATION METHODS
  // ========================================

  /**
   * Register a new user
   */
  async registerUser(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
    nationality?: string;
    address?: string;
    preferences?: {
      budget_range?: string;
      travel_style?: string;
      accommodation_type?: string;
      activity_preferences?: string[];
      dietary_restrictions?: string[];
      accessibility_needs?: string[];
    };
  }): Promise<{
    message: string;
    user: any;
    token: string;
  }> {
    console.log('=== API Client registerUser ===');
    console.log('Registration data:', userData);
    
    // Transform field names for backend API
    const backendUserData = {
      first_name: userData.firstName,
      last_name: userData.lastName,
      email: userData.email,
      password: userData.password,
      confirm_password: userData.confirmPassword,
      phone: userData.phone,
      date_of_birth: userData.dateOfBirth,
      gender: userData.gender,
      nationality: userData.nationality,
      address: userData.address,
      ...userData.preferences
    };
    
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(backendUserData),
    });
  }

  /**
   * Login user
   */
  async loginUser(credentials: {
    email: string;
    password: string;
  }): Promise<{
    message: string;
    user: any;
    token: string;
  }> {
    console.log('=== API Client loginUser ===');
    console.log('Login credentials:', { email: credentials.email, password: '[HIDDEN]' });
    
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  /**
   * Logout user
   */
  async logoutUser(token: string): Promise<{
    message: string;
  }> {
    return this.request('/auth/logout', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
    });
  }

  /**
   * Verify JWT token
   */
  async verifyUserToken(token: string): Promise<{
    valid: boolean;
    user?: any;
    error?: string;
  }> {
    return this.request('/auth/verify-token', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
    });
  }

  /**
   * Get all users (admin function)
   */
  async getUsers(filters?: {
    page?: number;
    per_page?: number;
  }): Promise<{
    users: any[];
    pagination: {
      page: number;
      pages: number;
      per_page: number;
      total: number;
      has_next: boolean;
      has_prev: boolean;
    };
  }> {
    const params = new URLSearchParams();
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.per_page) params.append('per_page', filters.per_page.toString());

    const query = params.toString();
    return this.request(`/auth/users${query ? `?${query}` : ''}`);
  }

  // ========================================
  // USER BOOKING METHODS
  // ========================================

  /**
   * Create a new booking for user
   */
  async createUserBooking(token: string, bookingData: {
    booking_type: 'accommodation' | 'local_service' | 'guide_service' | 'place_entry';
    service_id: number;
    place_id?: number;
    guest_count: number;
    check_in_date: string;
    check_out_date?: string;
    duration_days?: number;
    contact_name: string;
    contact_email: string;
    contact_phone?: string;
    special_requests?: string;
  }): Promise<{
    message: string;
    booking: any;
  }> {
    console.log('=== API Client createUserBooking ===');
    console.log('Token received length:', token?.length);
    console.log('Token received preview:', token?.substring(0, 50) + '...');
    console.log('Token received full (for debugging):', token);
    console.log('Booking data:', bookingData);
    
    // Validate token format
    if (!token || token.trim() === '') {
      throw new Error('Token is empty or null');
    }
    
    if (!token.includes('.')) {
      throw new Error('Token does not appear to be a valid JWT (no dots found)');
    }
    
    const headers = { 'Authorization': `Bearer ${token}` };
    console.log('Full Authorization header:', headers.Authorization);
    console.log('Headers being sent:', JSON.stringify(headers, null, 2));
    
    return this.request('/bookings/user', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(bookingData),
    });
  }

  /**
   * Get user's bookings
   */
  async getUserBookings(token: string, filters?: {
    page?: number;
    per_page?: number;
    status?: string;
  }): Promise<{
    bookings: any[];
    pagination: any;
  }> {
    const query = filters ? `?${this.buildQueryString(filters)}` : '';
    return this.request(`/bookings/user${query}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
  }

  /**
   * Get user's booking by ID
   */
  async getUserBooking(token: string, bookingId: number): Promise<{
    booking: any;
  }> {
    return this.request(`/bookings/user/${bookingId}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
  }

  /**
   * Cancel user's booking
   */
  async cancelUserBooking(token: string, bookingId: number): Promise<{
    message: string;
    booking: any;
  }> {
    return this.request(`/bookings/user/${bookingId}/cancel`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
    });
  }

  // ========================================
  // USER FAVORITES METHODS
  // ========================================

  /**
   * Add place to user favorites
   */
  async addToFavorites(token: string, placeId: number): Promise<{
    message: string;
    favorite: any;
  }> {
    return this.request('/favorites', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ place_id: placeId }),
    });
  }

  /**
   * Remove place from user favorites
   */
  async removeFromFavorites(token: string, placeId: number): Promise<{
    message: string;
  }> {
    return this.request(`/favorites/${placeId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
  }

  /**
   * Get user's favorite places
   */
  async getUserFavorites(token: string, filters?: {
    page?: number;
    per_page?: number;
  }): Promise<{
    favorites: any[];
    pagination: any;
  }> {
    const query = filters ? `?${this.buildQueryString(filters)}` : '';
    return this.request(`/favorites${query}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
  }

  /**
   * Check if place is in user favorites
   */
  async isFavorite(token: string, placeId: number): Promise<{
    is_favorite: boolean;
  }> {
    return this.request(`/favorites/${placeId}/check`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
  }

  // ========================================
  // AI GUIDE METHODS
  // ========================================

  /**
   * Analyze travel prompt with AI
   */
  async analyzeAIGuide(prompt: string): Promise<{
    status: string;
    user_prompt: string;
    ai_analysis: any;
    results: {
      places: Place[];
      accommodations: Accommodation[];
      guides: GuideService[];
      services: LocalService[];
    };
    summary: {
      total_results: number;
      places_found: number;
      accommodations_found: number;
      guides_found: number;
      services_found: number;
    };
  }> {
    return this.request('/ai-guide/analyze', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
  }

  /**
   * Get travel suggestions for AI guide
   */
  async getAIGuideSuggestions(): Promise<{
    status: string;
    suggestions: string[];
  }> {
    return this.request('/ai-guide/suggestions');
  }

  /**
   * Get available categories for AI guide
   */
  async getAIGuideCategories(): Promise<{
    status: string;
    categories: {
      places: PlaceCategory[];
      guide_types: string[];
      service_types: string[];
      accommodation_types: string[];
    };
  }> {
    return this.request('/ai-guide/categories');
  }

  // ========================================
  // AUDIO GENERATION METHODS (if available)
  // ========================================

  /**
   * Generate voice response using TTS
   */
  async generateVoiceResponse(text: string, options: {
    voice?: string;
    language?: string;
    speed?: number;
  } = {}): Promise<any> {
    // Note: Audio generation uses a different base URL
    const audioBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
    const response = await fetch(`${audioBaseUrl}/api/audio_generation/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text,
        voice: options.voice || 'nova',
        language: options.language || 'en-US',
        speed: options.speed || 1.0,
        summarize: true
      })
    });
    return response.json();
  }

  /**
   * Generate image from text
   */
  async generateImageFromText(text: string, model = 'flux'): Promise<any> {
    // Note: Audio generation uses a different base URL
    const audioBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
    const response = await fetch(`${audioBaseUrl}/api/audio_generation/generate-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text,
        model
      })
    });
    return response.json();
  }
}

// Create and export singleton instance
export const apiClient = new ApiClient();

// Export individual methods for backward compatibility
export const {
  getCountries,
  getCountry,
  createCountry,
  getStates,
  getCities,
  getCategories,
  getCategory,
  getCategoryTree,
  getPlaces,
  getFeaturedPlaces,
  getPlace,
  getPlaceBySlug,
  getPlaceById,
  createPlace,
  updatePlace,
  deletePlace,
  getPlaceImages,
  uploadPlaceImage,
  getPlaceReviews,
  createReview,
  getReviewStats,
  getPlaceWeather,
  getPlaceEvents,
  getPlaceTips,
  getPlaceVideos,
  incrementVideoView,
  getFeaturedVideos,
  globalSearch,
  getDashboardStats,
  getAccommodations,
  getAccommodation,
  getAccommodationBySlug,
  getAccommodationsNearPlace,
  getAccommodationById,
  getLocalServices,
  getLocalService,
  getLocalServiceBySlug,
  getLocalServicesForPlace,
  getLocalServiceById,
  getGuideServices,
  getGuideService,
  getGuideServiceBySlug,
  getGuideServicesForPlace,
  getGuideServiceById,
  getServiceProviders,
  getServiceProvider,
  createBooking,
  getBooking,
  updateBookingStatus,
  cancelBooking,
  getBookings,
  registerUser,
  loginUser,
  logoutUser,
  verifyUserToken,
  getUsers,
  createUserBooking,
  getUserBookings,
  getUserBooking,
  cancelUserBooking,
  addToFavorites,
  removeFromFavorites,
  getUserFavorites,
  isFavorite,
  analyzeAIGuide,
  getAIGuideSuggestions,
  getAIGuideCategories,
  generateVoiceResponse,
  generateImageFromText,
} = apiClient;

export default apiClient;
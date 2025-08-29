'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { apiClient } from '@/lib/api';
import { Place, Accommodation, GuideService, LocalService, ServiceProvider, PlaceCategory, Country } from '@/lib/types';
import { Search, Filter, MapPin, Star, Clock, DollarSign, Users, Calendar, Grid, List, ChevronDown, X, SlidersHorizontal, Hotel, User, Briefcase } from 'lucide-react';
import Header from '@/components/Header';

// Types for search results
interface SearchResults {
  places: Place[];
  accommodations: Accommodation[];
  guides: GuideService[];
  services: LocalService[];
  providers: ServiceProvider[];
  total: number;
}

interface SearchFilters {
  query: string;
  category: 'all' | 'places' | 'accommodations' | 'guides' | 'services' | 'providers';
  location: {
    country_id?: number;
    state_id?: number;
    city_id?: number;
  };
  priceRange: {
    min?: number;
    max?: number;
  };
  rating: {
    min?: number;
  };
  amenities: string[];
  serviceTypes: string[];
  accommodationTypes: string[];
  guideTypes: string[];
  sortBy: 'relevance' | 'rating' | 'price_low' | 'price_high' | 'date' | 'popularity';
}

const ACCOMMODATION_TYPES = [
  'Hotel', 'Guesthouse', 'Lodge', 'Resort', 'Homestay', 'Hostel', 'Camping'
];

const GUIDE_TYPES = [
  'Trekking Guide', 'Cultural Guide', 'Wildlife Guide', 'Mountain Guide', 
  'City Guide', 'Adventure Guide', 'Photography Guide'
];

const SERVICE_TYPES = [
  'Tour Package', 'Transportation', 'Equipment Rental', 'Food Service', 
  'Shopping', 'Photography', 'Cultural Experience', 'Adventure Activity'
];

const AMENITIES = [
  'WiFi', 'Parking', 'Restaurant', 'Room Service', 'Laundry', 
  'Air Conditioning', 'Hot Water', 'Pet Friendly', 'Generator', 
  'Pool', 'Spa', 'Gym', 'Conference Room', 'Airport Shuttle',
  'Concierge', 'Business Center', 'Elevator', 'Wheelchair Accessible'
];

const PRICE_RANGES = [
  { label: 'Budget (Under $50)', min: 0, max: 50 },
  { label: 'Mid-range ($50-150)', min: 50, max: 150 },
  { label: 'Luxury ($150-300)', min: 150, max: 300 },
  { label: 'Premium ($300+)', min: 300, max: undefined }
];

const RATING_FILTERS = [
  { label: '4.5+ Stars', value: 4.5 },
  { label: '4+ Stars', value: 4.0 },
  { label: '3+ Stars', value: 3.0 },
  { label: '2+ Stars', value: 2.0 },
  { label: 'Any Rating', value: 0 }
];

export default function AdvancedSearchPage() {
  const [results, setResults] = useState<SearchResults>({
    places: [],
    accommodations: [],
    guides: [],
    services: [],
    providers: [],
    total: 0
  });
  
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: 'all',
    location: {},
    priceRange: {},
    rating: {},
    amenities: [],
    serviceTypes: [],
    accommodationTypes: [],
    guideTypes: [],
    sortBy: 'relevance'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [categories, setCategories] = useState<PlaceCategory[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [categoriesRes, countriesRes] = await Promise.all([
          apiClient.getCategories(),
          apiClient.getCountries({ per_page: 50 })
        ]);
        setCategories(categoriesRes);
        setCountries(countriesRes.countries);
      } catch (err) {
        console.error('Failed to load initial data:', err);
      }
    };
    loadInitialData();
  }, []);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (searchFilters: SearchFilters) => {
      if (!searchFilters.query.trim() && searchFilters.category === 'all') {
        setResults({ places: [], accommodations: [], guides: [], services: [], providers: [], total: 0 });
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const searchPromises: Promise<any>[] = [];

        if (searchFilters.category === 'all' || searchFilters.category === 'places') {
          searchPromises.push(
            (apiClient as any).getPlaces({
              q: searchFilters.query,
              category_id: undefined,
              country_id: searchFilters.location.country_id,
              state_id: searchFilters.location.state_id,
              city_id: searchFilters.location.city_id,
              min_rating: searchFilters.rating.min,
              sort: searchFilters.sortBy === 'rating' ? 'rating' : 
                    searchFilters.sortBy === 'popularity' ? 'popularity' : 'name',
              per_page: 20
            }).then((res: any) => ({ places: res.places || [] })).catch(() => ({ places: [] }))
          );
        }

        if (searchFilters.category === 'all' || searchFilters.category === 'accommodations') {
          const accommodationFilters: any = {
            q: searchFilters.query,
            city_id: searchFilters.location.city_id,
            min_rating: searchFilters.rating.min,
            sort_by: searchFilters.sortBy === 'rating' ? 'rating' : 
                     searchFilters.sortBy.includes('price') ? 'price' : 'rating',
            per_page: 20
          };

          if (searchFilters.accommodationTypes.length > 0) {
            accommodationFilters.accommodation_type = searchFilters.accommodationTypes[0];
          }
          if (searchFilters.priceRange.max) {
            accommodationFilters.max_price = searchFilters.priceRange.max;
          }

          searchPromises.push(
            apiClient.getAccommodations(accommodationFilters)
              .then((res: any) => ({ accommodations: res.accommodations || [] }))
              .catch(() => ({ accommodations: [] }))
          );
        }

        if (searchFilters.category === 'all' || searchFilters.category === 'guides') {
          const guideFilters: any = {
            q: searchFilters.query,
            city_id: searchFilters.location.city_id,
            min_rating: searchFilters.rating.min,
            per_page: 20
          };

          if (searchFilters.guideTypes.length > 0) {
            guideFilters.guide_type = searchFilters.guideTypes[0];
          }

          searchPromises.push(
            apiClient.getGuideServices(guideFilters)
              .then((res: any) => ({ guides: res.guides || [] }))
              .catch(() => ({ guides: [] }))
          );
        }

        if (searchFilters.category === 'all' || searchFilters.category === 'services') {
          const serviceFilters: any = {
            q: searchFilters.query,
            city_id: searchFilters.location.city_id,
            min_rating: searchFilters.rating.min,
            per_page: 20
          };

          if (searchFilters.serviceTypes.length > 0) {
            serviceFilters.service_type = searchFilters.serviceTypes[0];
          }

          searchPromises.push(
            apiClient.getLocalServices(serviceFilters)
              .then((res: any) => ({ services: res.services || [] }))
              .catch(() => ({ services: [] }))
          );
        }

        const searchResults = await Promise.all(searchPromises);
        
        const combinedResults: SearchResults = {
          places: [],
          accommodations: [],
          guides: [],
          services: [],
          providers: [],
          total: 0
        };

        searchResults.forEach(result => {
          if (result.places) combinedResults.places = result.places;
          if (result.accommodations) combinedResults.accommodations = result.accommodations;
          if (result.guides) combinedResults.guides = result.guides;
          if (result.services) combinedResults.services = result.services;
          if (result.providers) combinedResults.providers = result.providers;
        });

        combinedResults.total = 
          combinedResults.places.length + 
          combinedResults.accommodations.length + 
          combinedResults.guides.length + 
          combinedResults.services.length + 
          combinedResults.providers.length;

        setResults(combinedResults);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed');
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  // Trigger search when filters change
  useEffect(() => {
    debouncedSearch(filters);
  }, [filters, debouncedSearch]);

  const updateFilters = (updates: Partial<SearchFilters>) => {
    setFilters(prev => ({ ...prev, ...updates }));
  };

  const clearFilters = () => {
    setFilters({
      query: filters.query, // Keep the search query
      category: 'all',
      location: {},
      priceRange: {},
      rating: {},
      amenities: [],
      serviceTypes: [],
      accommodationTypes: [],
      guideTypes: [],
      sortBy: 'relevance'
    });
  };

  const getImageUrl = (item: any) => {
    // Priority 1: Use image_url field from database 
    if (item.image_url) {
      return item.image_url;
    }
    // Priority 2: Use first image from images array
    if (item.images && item.images.length > 0) {
      return item.images[0].url;
    }
    // Priority 3: Use primary image
    if (item.primary_image) {
      return item.primary_image.url;
    }
    // Priority 4: Use photo_url (for services/accommodations)
    if (item.photo_url) {
      return item.photo_url;
    }
    // Fallback to placeholder
    return `https://picsum.photos/400/300?random=${item.id}`;
  };

  const renderSearchResult = (item: any, type: string) => {
    const imageUrl = getImageUrl(item);
    const isListView = viewMode === 'list';

    const getResultLink = () => {
      switch (type) {
        case 'places':
          return `/places/${item.slug}`;
        case 'accommodations':
          return `/accommodations/${item.slug}`;
        case 'guides':
          return `/guides/${item.slug}`;
        case 'services':
          return `/services/${item.slug}`;
        default:
          return '#';
      }
    };

    const getResultTitle = () => {
      return item.name || item.guide_name || item.business_name || 'Untitled';
    };

    const getResultDescription = () => {
      return item.short_description || item.description || item.bio || 'No description available';
    };

    const getResultPrice = () => {
      if (item.price_per_night) return `$${item.price_per_night}/night`;
      if (item.daily_rate) return `$${item.daily_rate}/day`;
      if (item.base_price) return `$${item.base_price}`;
      if (item.entry_fee && !item.is_free) return `$${item.entry_fee}`;
      return null;
    };

    const getResultRating = () => {
      return item.average_rating || 0;
    };

    const getResultCategory = () => {
      switch (type) {
        case 'places':
          return item.category?.name || 'Place';
        case 'accommodations':
          return item.accommodation_type || 'Accommodation';
        case 'guides':
          return item.guide_type || 'Guide';
        case 'services':
          return item.service_type || 'Service';
        default:
          return type;
      }
    };

    if (isListView) {
      // Professional List View Design
      return (
        <Link key={`${type}-${item.id}`} href={getResultLink()} 
              className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 overflow-hidden mb-6">
          <div className="flex">
            {/* Image Section */}
            <div className="w-80 h-56 relative overflow-hidden bg-gray-100 flex-shrink-0">
              <Image
                src={imageUrl}
                alt={getResultTitle()}
                width={320}
                height={224}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-gray-700 shadow-sm">
                  {getResultCategory()}
                </span>
              </div>
              {getResultRating() > 0 && (
                <div className="absolute top-4 right-4 flex items-center bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 shadow-sm">
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                  <span className="text-xs font-medium text-gray-700 ml-1">
                    {getResultRating().toFixed(1)}
                  </span>
                </div>
              )}
            </div>

            {/* Content Section */}
            <div className="flex-1 p-8">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {getResultTitle()}
                  </h3>
                  {item.city && (
                    <div className="flex items-center text-gray-500 mb-3">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span className="text-sm">
                        {item.city} {item.country?.name && `, ${item.country.name}`}
                      </span>
                    </div>
                  )}
                </div>
                <div className="text-right ml-6">
                  {getResultPrice() && (
                    <div className="text-2xl font-bold text-green-600 mb-1">
                      {getResultPrice()}
                    </div>
                  )}
                </div>
              </div>

              <p className="text-gray-600 line-clamp-3 mb-6 leading-relaxed text-base">
                {getResultDescription()}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-4">
                  {item.phone && (
                    <div className="text-sm text-gray-500">
                      📞 Contact available
                    </div>
                  )}
                  {item.website && (
                    <div className="text-sm text-gray-500">
                      🌐 Website
                    </div>
                  )}
                  {item.has_wifi && (
                    <div className="text-sm text-gray-500">
                      📶 WiFi
                    </div>
                  )}
                </div>
                
                <div className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-all duration-200 shadow-sm hover:shadow-md">
                  View Details
                  <svg className="w-4 h-4 ml-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </Link>
      );
    }

    // Professional Grid View Design
    return (
      <Link key={`${type}-${item.id}`} href={getResultLink()}
            className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 overflow-hidden hover:-translate-y-2">
        {/* Image Section */}
        <div className="relative overflow-hidden bg-gray-100">
          <Image
            src={imageUrl}
            alt={getResultTitle()}
            width={400}
            height={240}
            className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-gray-700 shadow-sm">
              {getResultCategory()}
            </span>
          </div>
          {getResultRating() > 0 && (
            <div className="absolute top-4 right-4 flex items-center bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 shadow-sm">
              <Star className="w-3 h-3 text-yellow-400 fill-current" />
              <span className="text-xs font-medium text-gray-700 ml-1">
                {getResultRating().toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold text-gray-900 line-clamp-2 flex-1 group-hover:text-blue-600 transition-colors">
              {getResultTitle()}
            </h3>
          </div>

          {item.city && (
            <div className="flex items-center text-gray-500 mb-3">
              <MapPin className="w-4 h-4 mr-2" />
              <span className="text-sm">
                {item.city} {item.country?.name && `, ${item.country.name}`}
              </span>
            </div>
          )}

          <p className="text-gray-600 line-clamp-3 mb-4 leading-relaxed">
            {getResultDescription()}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-3">
              {item.phone && (
                <div className="text-xs text-gray-500">
                  📞
                </div>
              )}
              {item.website && (
                <div className="text-xs text-gray-500">
                  🌐
                </div>
              )}
              {item.has_wifi && (
                <div className="text-xs text-gray-500">
                  📶
                </div>
              )}
            </div>
            
            <div className="text-right">
              {getResultPrice() && (
                <div className="text-xl font-bold text-green-600 mb-2">
                  {getResultPrice()}
                </div>
              )}
              <div className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium">
                View Details
                <svg className="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  };

  // Fetch search suggestions
  const fetchSuggestions = useCallback(async (query: string) => {
    if (!query || query.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      // Mock suggestions - in real app, you'd call an API
      const mockSuggestions = [
        { type: 'place', text: 'Kathmandu Durbar Square', category: 'Historical Site', location: 'Kathmandu' },
        { type: 'place', text: 'Everest Base Camp', category: 'Mountain', location: 'Solukhumbu' },
        { type: 'accommodation', text: 'Hotel Himalaya', category: 'Hotel', location: 'Kathmandu' },
        { type: 'accommodation', text: 'Pokhara Grand Hotel', category: 'Hotel', location: 'Pokhara' },
        { type: 'guide', text: 'Mountain Trekking Guide', category: 'Trekking Guide', location: 'Kathmandu' },
        { type: 'service', text: 'Helicopter Tour Service', category: 'Tour Service', location: 'Kathmandu' },
      ].filter(s => s.text.toLowerCase().includes(query.toLowerCase()) || s.location.toLowerCase().includes(query.toLowerCase()));

      setSuggestions(mockSuggestions.slice(0, 5));
      setShowSuggestions(true);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  }, []);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.category !== 'all') count++;
    if (Object.keys(filters.location).length > 0) count++;
    if (Object.keys(filters.priceRange).length > 0) count++;
    if (Object.keys(filters.rating).length > 0) count++;
    if (filters.amenities.length > 0) count++;
    if (filters.serviceTypes.length > 0) count++;
    if (filters.accommodationTypes.length > 0) count++;
    if (filters.guideTypes.length > 0) count++;
    if (filters.sortBy !== 'relevance') count++;
    return count;
  }, [filters]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Advanced Search & Discovery
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Find the perfect places, accommodations, guides, and services for your journey
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 text-center">
              <MapPin className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-700">{results.places.length}</div>
              <div className="text-sm text-blue-600">Places</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 text-center">
              <Hotel className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-700">{results.accommodations.length}</div>
              <div className="text-sm text-green-600">Accommodations</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 text-center">
              <User className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-700">{results.guides.length}</div>
              <div className="text-sm text-purple-600">Guides</div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 text-center">
              <Briefcase className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-orange-700">{results.services.length}</div>
              <div className="text-sm text-orange-600">Services</div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-gradient-to-r from-white to-blue-50 rounded-2xl shadow-lg p-8 mb-6 border border-blue-100">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-4 h-6 w-6 text-gray-400" />
              <input
                type="text"
                placeholder="Search for places, accommodations, guides, services..."
                value={filters.query}
                onChange={(e) => {
                  updateFilters({ query: e.target.value });
                  if (e.target.value.length >= 2) {
                    fetchSuggestions(e.target.value);
                  } else {
                    setSuggestions([]);
                    setShowSuggestions(false);
                  }
                }}
                onFocus={() => {
                  if (suggestions.length > 0) {
                    setShowSuggestions(true);
                  }
                }}
                onBlur={() => {
                  // Delay hiding suggestions to allow clicking
                  setTimeout(() => setShowSuggestions(false), 200);
                }}
                className="w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm"
              />
              
              {/* Search Suggestions */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-lg mt-2 z-50 max-h-80 overflow-y-auto">
                  {suggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      onClick={() => {
                        updateFilters({ query: suggestion.text });
                        setShowSuggestions(false);
                      }}
                      className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 flex items-center space-x-3"
                    >
                      <div className="flex-shrink-0">
                        {suggestion.type === 'place' && <MapPin className="w-4 h-4 text-blue-500" />}
                        {suggestion.type === 'accommodation' && <Hotel className="w-4 h-4 text-green-500" />}
                        {suggestion.type === 'guide' && <User className="w-4 h-4 text-purple-500" />}
                        {suggestion.type === 'service' && <Briefcase className="w-4 h-4 text-orange-500" />}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{suggestion.text}</div>
                        <div className="text-sm text-gray-500">
                          {suggestion.category} {suggestion.location && `• ${suggestion.location}`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={filters.category}
                onChange={(e) => updateFilters({ category: e.target.value as any })}
                className="px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-700 font-medium min-w-[140px]"
              >
                <option value="all">All Categories</option>
                <option value="places">🗺️ Places</option>
                <option value="accommodations">🏨 Hotels</option>
                <option value="guides">👨‍🏫 Guides</option>
                <option value="services">🛠️ Services</option>
              </select>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center px-6 py-4 rounded-xl border-2 transition-all duration-200 font-medium ${
                  showFilters 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-lg' 
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300'
                }`}
              >
                <SlidersHorizontal className="h-5 w-5 mr-2" />
                Advanced Filters
                {activeFiltersCount > 0 && (
                  <span className="ml-2 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-bold">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
              
              <div className="flex bg-gray-100 rounded-xl p-1 border-2 border-gray-200">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-3 rounded-lg transition-all duration-200 ${viewMode === 'grid' ? 'bg-white shadow-md text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                  title="Grid View"
                >
                  <Grid className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-3 rounded-lg transition-all duration-200 ${viewMode === 'list' ? 'bg-white shadow-md text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                  title="List View"
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Filters Panel */}
        {showFilters && (
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg p-8 mb-6 border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Advanced Search Filters</h3>
                <p className="text-gray-600 mt-1">Refine your search with precise criteria</p>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-500">
                  {activeFiltersCount} active filter{activeFiltersCount !== 1 ? 's' : ''}
                </span>
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
                >
                  Clear All
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => updateFilters({ category: e.target.value as any })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  <option value="places">Places</option>
                  <option value="accommodations">Accommodations</option>
                  <option value="guides">Guides</option>
                  <option value="services">Services</option>
                </select>
              </div>

              {/* Location Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Country
                </label>
                <select
                  value={filters.location.country_id || ''}
                  onChange={(e) => updateFilters({ 
                    location: { 
                      ...filters.location, 
                      country_id: e.target.value ? parseInt(e.target.value) : undefined 
                    } 
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Countries</option>
                  {countries.map(country => (
                    <option key={country.id} value={country.id}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Price ($)
                </label>
                <input
                  type="number"
                  placeholder="Enter max price"
                  value={filters.priceRange.max || ''}
                  onChange={(e) => updateFilters({ 
                    priceRange: { 
                      ...filters.priceRange, 
                      max: e.target.value ? parseFloat(e.target.value) : undefined 
                    } 
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Rating Filter */}
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  ⭐ Minimum Rating
                </label>
                <div className="space-y-2">
                  {RATING_FILTERS.map((rating) => (
                    <label key={rating.value} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="rating"
                        value={rating.value}
                        checked={(filters.rating.min || 0) === rating.value}
                        onChange={(e) => updateFilters({ 
                          rating: { 
                            ...filters.rating, 
                            min: parseFloat(e.target.value) || undefined 
                          } 
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-3 text-sm text-gray-700 font-medium">{rating.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  💰 Price Range
                </label>
                <div className="space-y-2">
                  {PRICE_RANGES.map((range, index) => (
                    <label key={index} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="priceRange"
                        checked={filters.priceRange.min === range.min && filters.priceRange.max === range.max}
                        onChange={() => updateFilters({ 
                          priceRange: { min: range.min, max: range.max } 
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-3 text-sm text-gray-700 font-medium">{range.label}</span>
                    </label>
                  ))}
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="priceRange"
                      checked={!filters.priceRange.min && !filters.priceRange.max}
                      onChange={() => updateFilters({ priceRange: {} })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-3 text-sm text-gray-700 font-medium">Any Price</span>
                  </label>
                </div>
              </div>

              {/* Accommodation Types */}
              {(filters.category === 'all' || filters.category === 'accommodations') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Accommodation Type
                  </label>
                  <select
                    value={filters.accommodationTypes[0] || ''}
                    onChange={(e) => updateFilters({ 
                      accommodationTypes: e.target.value ? [e.target.value] : [] 
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Types</option>
                    {ACCOMMODATION_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Guide Types */}
              {(filters.category === 'all' || filters.category === 'guides') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Guide Type
                  </label>
                  <select
                    value={filters.guideTypes[0] || ''}
                    onChange={(e) => updateFilters({ 
                      guideTypes: e.target.value ? [e.target.value] : [] 
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Types</option>
                    {GUIDE_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Service Types */}
              {(filters.category === 'all' || filters.category === 'services') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service Type
                  </label>
                  <select
                    value={filters.serviceTypes[0] || ''}
                    onChange={(e) => updateFilters({ 
                      serviceTypes: e.target.value ? [e.target.value] : [] 
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Types</option>
                    {SERVICE_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Sort By */}
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  🔄 Sort Results By
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => updateFilters({ sortBy: e.target.value as any })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-700 font-medium"
                >
                  <option value="relevance">📊 Relevance</option>
                  <option value="rating">⭐ Highest Rated</option>
                  <option value="price_low">💰 Price: Low to High</option>
                  <option value="price_high">💎 Price: High to Low</option>
                  <option value="popularity">🔥 Most Popular</option>
                  <option value="date">🆕 Recently Added</option>
                </select>
              </div>

              {/* Amenities Filter */}
              {(filters.category === 'all' || filters.category === 'accommodations') && (
                <div className="bg-white rounded-xl p-4 border border-gray-200 col-span-full">
                  <label className="block text-sm font-semibold text-gray-900 mb-3">
                    🏨 Amenities & Features
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                    {AMENITIES.map((amenity) => (
                      <label key={amenity} className="flex items-center cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors">
                        <input
                          type="checkbox"
                          checked={filters.amenities.includes(amenity)}
                          onChange={(e) => {
                            const newAmenities = e.target.checked
                              ? [...filters.amenities, amenity]
                              : filters.amenities.filter(a => a !== amenity);
                            updateFilters({ amenities: newAmenities });
                          }}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700 font-medium">{amenity}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Search Results Header */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {loading ? '🔍 Searching...' : '🎯 Search Results'}
                </h2>
                {!loading && (
                  <div className="flex items-center space-x-6 text-sm text-gray-600">
                    <span className="font-semibold">
                      {results.total} total results found
                    </span>
                    {filters.query && (
                      <span className="inline-flex items-center space-x-1">
                        <span>for</span>
                        <span className="font-medium text-blue-700">"{filters.query}"</span>
                      </span>
                    )}
                    {filters.category !== 'all' && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                        {filters.category}
                      </span>
                    )}
                  </div>
                )}
              </div>
              
              {!loading && results.total > 0 && (
                <div className="flex items-center space-x-4 mt-4 md:mt-0">
                  <div className="text-sm text-gray-500">
                    View as:
                  </div>
                  <div className="flex bg-white rounded-lg p-1 shadow-sm border border-gray-200">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`px-3 py-2 rounded-md transition-all duration-200 flex items-center space-x-2 ${
                        viewMode === 'grid' 
                          ? 'bg-blue-600 text-white shadow-sm' 
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Grid className="w-4 h-4" />
                      <span className="text-sm font-medium">Grid</span>
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`px-3 py-2 rounded-md transition-all duration-200 flex items-center space-x-2 ${
                        viewMode === 'list' 
                          ? 'bg-blue-600 text-white shadow-sm' 
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <List className="w-4 h-4" />
                      <span className="text-sm font-medium">List</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-8' : 'space-y-0'}>
              {/* Render all results */}
              {results.places.map(place => renderSearchResult(place, 'places'))}
              {results.accommodations.map(accommodation => renderSearchResult(accommodation, 'accommodations'))}
              {results.guides.map(guide => renderSearchResult(guide, 'guides'))}
              {results.services.map(service => renderSearchResult(service, 'services'))}
              {results.providers.map(provider => renderSearchResult(provider, 'providers'))}
              
              {results.total === 0 && !loading && (
                <div className="col-span-full text-center py-20 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border-2 border-dashed border-gray-200">
                  <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <Search className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    No results found
                  </h3>
                  <p className="text-gray-600 text-lg mb-6 max-w-md mx-auto">
                    We couldn't find any results matching your criteria. Try adjusting your search or browse our categories.
                  </p>
                  <div className="flex justify-center space-x-4">
                    <button 
                      onClick={clearFilters}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Clear Filters
                    </button>
                    <button 
                      onClick={() => setFilters(prev => ({ ...prev, query: '' }))}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                    >
                      New Search
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
  );
}

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

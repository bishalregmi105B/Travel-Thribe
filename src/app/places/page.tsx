'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { Place, PlaceCategory, Country, State, City } from "../../lib/types";
import { apiClient } from "../../lib/api";
import Header from "../../components/Header";

export default function PlacesPage() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [categories, setCategories] = useState<PlaceCategory[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<number | null>(null);
  const [selectedState, setSelectedState] = useState<number | null>(null);
  const [selectedCity, setSelectedCity] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState("popularity");

  // Helper function to get image URL with fallback
  const getImageUrl = (place: Place) => {
    // Priority 1: Use image_url field from database
    if (place.image_url) {
      return place.image_url;
    }
    // Priority 2: Use first image from images array
    if (place.images && place.images.length > 0) {
      return place.images[0].url;
    }
    // Priority 3: Use primary image
    if (place.primary_image) {
      return place.primary_image.url;
    }
    // Fallback to placeholder image based on place ID
    return `https://picsum.photos/400/300?random=${place.id}`;
  };

  const loadPlaces = async (page: number = 1) => {
    try {
      setLoading(true);
      
      const filters: any = {
        page: page,
        per_page: 12,
        status: 'Published'
      };

      if (selectedCategory) {
        filters.category_id = selectedCategory;
      }
      if (selectedCountry) {
        filters.country_id = selectedCountry;
      }
      if (selectedState) {
        filters.state_id = selectedState;
      }
      if (selectedCity) {
        filters.city_id = selectedCity;
      }
      
      if (searchQuery.trim()) {
        filters.search = searchQuery.trim();
      }

      if (sortBy === 'rating') {
        filters.sort = 'rating';
      } else if (sortBy === 'newest') {
        filters.sort = 'created_at';
      } else if (sortBy === 'alphabetical') {
        filters.sort = 'name';
      }
      
      const response = await apiClient.getPlaces(filters);
      
      if (response && response.places) {
        setPlaces(response.places);
        setTotalPages(response.pagination?.pages || 1);
      } else {
        setPlaces([]);
      }
    } catch (error) {
      console.error('Failed to load places:', error);
      setError(error instanceof Error ? error.message : 'Failed to load places');
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const categoriesResponse = await apiClient.getCategories();
      setCategories(Array.isArray(categoriesResponse) ? categoriesResponse : []);
    } catch (error) {
      console.error('Failed to load categories:', error);
      setCategories([]);
    }
  };

  const loadCountries = async () => {
    try {
      const res = await apiClient.getCountries({ per_page: 200 });
      setCountries(res.countries || []);
    } catch (error) {
      console.error('Failed to load countries:', error);
      setCountries([]);
    }
  };

  const loadStates = async (countryId: number) => {
    try {
      const res = await apiClient.getStates(countryId, { per_page: 200 });
      setStates(res.states || []);
    } catch (error) {
      console.error('Failed to load states:', error);
      setStates([]);
    }
  };

  const loadCities = async (countryId: number, stateId?: number) => {
    try {
      const res = await apiClient.getCities(countryId, { per_page: 200, state_id: stateId });
      setCities(res.cities || []);
    } catch (error) {
      console.error('Failed to load cities:', error);
      setCities([]);
    }
  };

  useEffect(() => {
    loadCategories();
    loadCountries();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    loadPlaces(1);
  }, [selectedCategory, selectedCountry, selectedState, selectedCity, searchQuery, sortBy]);

  // When country changes, refresh states and cities
  useEffect(() => {
    if (selectedCountry) {
      loadStates(selectedCountry);
      loadCities(selectedCountry);
    } else {
      setStates([]);
      setCities([]);
    }
    setSelectedState(null);
    setSelectedCity(null);
  }, [selectedCountry]);

  // When state changes, refresh cities
  useEffect(() => {
    if (selectedCountry && selectedState) {
      loadCities(selectedCountry, selectedState);
    } else if (selectedCountry) {
      loadCities(selectedCountry);
    } else {
      setCities([]);
    }
    setSelectedCity(null);
  }, [selectedState]);

  useEffect(() => {
    if (currentPage > 1) {
      loadPlaces(currentPage);
    }
  }, [currentPage]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    loadPlaces(1);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 to-orange-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-6">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <span className="text-blue-600 font-medium">Explore All Places</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-6">
              Discover Amazing<br />
              <span className="text-blue-500">Places</span> in Nepal
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              From ancient temples to towering peaks, explore Nepal's most incredible destinations
            </p>
          </div>
        </div>
      </section>

      {/* Filters and Search */}
      <section className="py-8 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search places..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </form>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedCategory === null
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Categories
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            {/* Sort */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Location Filters */}
              <select
                value={selectedCountry ?? ''}
                onChange={(e) => setSelectedCountry(e.target.value ? Number(e.target.value) : null)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Countries</option>
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                value={selectedState ?? ''}
                onChange={(e) => setSelectedState(e.target.value ? Number(e.target.value) : null)}
                disabled={!selectedCountry || states.length === 0}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="">All States</option>
                {states.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <select
                value={selectedCity ?? ''}
                onChange={(e) => setSelectedCity(e.target.value ? Number(e.target.value) : null)}
                disabled={!selectedCountry || cities.length === 0}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="">All Cities</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="popularity">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest</option>
                <option value="alphabetical">A-Z</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Places Grid */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {searchQuery ? `Search Results for "${searchQuery}"` : selectedCategory ? categories.find(c => c.id === selectedCategory)?.name : 'All Places'}
              {!loading && <span className="text-gray-500 text-base font-normal ml-2">({places.length} places found)</span>}
            </h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-lg overflow-hidden animate-pulse">
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-4">
                    <div className="h-5 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded mb-3"></div>
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-200 rounded w-16"></div>
                      <div className="h-3 bg-gray-200 rounded w-12"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : places.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {places.map((place) => (
                  <Link key={place.id} href={`/places/${place.slug}`} className="group">
                    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all group-hover:scale-105">
                      <div className="h-48 relative overflow-hidden">
                        <img 
                          src={getImageUrl(place)} 
                          alt={place.primary_image?.alt_text || place.images?.[0]?.alt_text || place.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${place.id}`;
                          }}
                        />
                        <div className="absolute inset-0  bg-opacity-20 group-hover:bg-opacity-30 transition-opacity"></div>
                        
                        {/* Rating Badge */}
                        <div className="absolute top-3 right-3 bg-white rounded-lg px-2 py-1">
                          <div className="flex items-center space-x-1">
                            <span className="text-yellow-400 text-sm">★</span>
                            <span className="text-xs font-medium">{place.average_rating?.toFixed(1) || 'N/A'}</span>
                          </div>
                        </div>

                        {/* Price Badge */}
                        <div className="absolute bottom-3 left-3 bg-white bg-opacity-90 rounded-lg px-2 py-1">
                          <div className="text-sm font-medium text-gray-800">
                            {place.is_free ? 'Free' : place.entry_fee ? `${place.currency_code || 'NPR'} ${place.entry_fee}` : 'Entry Fee Varies'}
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                            {place.name}
                          </h3>
                          {place.featured && (
                            <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full font-medium">
                              Featured
                            </span>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {place.short_description || 'Discover this amazing destination in Nepal'}
                        </p>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>{place.city_name || 'Nepal'}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <span>{place.total_reviews || 0} reviews</span>
                          </div>
                        </div>

                        {/* Difficulty Level */}
                        {place.difficulty_level && (
                          <div className="mt-2 flex items-center">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              place.difficulty_level === 'Easy' ? 'bg-green-100 text-green-800' :
                              place.difficulty_level === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                              place.difficulty_level === 'Challenging' ? 'bg-red-100 text-red-800' :
                              place.difficulty_level === 'Expert' ? 'bg-red-900 text-red-100' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {place.difficulty_level}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    const page = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                          currentPage === page
                            ? 'bg-blue-500 text-white'
                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No Places Found</h3>
              <p className="text-gray-600 mb-6">
                {searchQuery 
                  ? `No places found matching "${searchQuery}". Try adjusting your search.`
                  : selectedCategory 
                  ? "No places found in this category."
                  : "No places are available at the moment."
                }
              </p>
              <div className="space-x-4">
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory(null);
                  }}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold"
                >
                  Clear Filters
                </button>
                <Link
                  href="/"
                  className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold inline-block"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

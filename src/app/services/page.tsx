'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/api';
import { LocalService } from '@/lib/types';
import ServicesAssistant from '@/components/ai/adapters/tourism/ServicesAssistant';
import Header from '@/components/Header';

interface ServiceFilters {
  service_type?: string;
  category?: string;
  price_range?: string;
  min_rating?: number;
  max_price?: number;
  pickup_available?: boolean;
  insurance_covered?: boolean;
  sort_by?: string;
}

const serviceTypeIcons: Record<string, string> = {
  'Tour Package': '🎒',
  'Transportation': '🚗',
  'Equipment Rental': '⛷️',
  'Food Service': '🍽️',
  'Shopping': '🛍️',
  'Photography': '📸',
  'Cultural Experience': '🎭',
  'Adventure Activity': '🏔️'
};

const priceRanges = ['Budget', 'Mid-range', 'Premium'];

export default function ServicesPage() {
  const [services, setServices] = useState<LocalService[]>([]);
  const [serviceTypes, setServiceTypes] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ServiceFilters>({
    sort_by: 'rating'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    loadServicesData();
    loadServiceTypes();
  }, []);

  useEffect(() => {
    loadServices();
  }, [filters, page]);

  const loadServicesData = async () => {
    try {
      // Mock service types data - replace with actual API call when available
      const mockServiceTypes = [
        'Tour Package', 'Transportation', 'Equipment Rental', 'Food Service',
        'Shopping', 'Photography', 'Cultural Experience', 'Adventure Activity'
      ];
      const mockCategories = [
        'Adventure', 'Culture', 'Nature', 'Food & Dining', 'Transportation', 'Shopping'
      ];
      
      setServiceTypes(mockServiceTypes);
      setCategories(mockCategories);
    } catch (error) {
      console.error('Failed to load service types:', error);
    }
  };

  const loadServiceTypes = async () => {
    // This will be called once to load service types
  };

  const loadServices = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getLocalServices({
        ...filters,
        page,
        per_page: 12
      });
      
      if (response.services) {
        setServices(response.services);
        setTotalPages(response.pagination.pages || 0);
      } else {
        setServices([]);
      }
    } catch (error) {
      console.error('Failed to load services:', error);
      setError('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key: keyof ServiceFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ sort_by: 'rating' });
    setPage(1);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.service_type) count++;
    if (filters.category) count++;
    if (filters.price_range) count++;
    if (filters.min_rating) count++;
    if (filters.max_price) count++;
    if (filters.pickup_available !== undefined) count++;
    if (filters.insurance_covered !== undefined) count++;
    return count;
  };

  const formatPrice = (price?: number, currency = 'NPR', pricingType = 'Per Person') => {
    if (!price) return 'Price on request';
    return `${currency} ${price.toLocaleString()} ${pricingType}`;
  };

  const getRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center space-x-1">
        {Array(fullStars).fill(0).map((_, i) => (
          <span key={i} className="text-yellow-400">★</span>
        ))}
        {hasHalfStar && <span className="text-yellow-400">☆</span>}
        {Array(emptyStars).fill(0).map((_, i) => (
          <span key={i} className="text-gray-300">☆</span>
        ))}
        <span className="text-sm text-gray-600 ml-1">({rating.toFixed(1)})</span>
      </div>
    );
  };

  const getDurationText = (hours?: number) => {
    if (!hours) return '';
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
  };

  const ServiceCard = ({ service }: { service: LocalService }) => {
    // Get gradient based on service type when no real image is available
    const getGradientBackground = (type: string) => {
      const gradients = {
        'Tour Package': 'from-emerald-600 via-green-500 to-teal-600',
        'Transportation': 'from-blue-600 via-indigo-500 to-purple-600',
        'Equipment Rental': 'from-orange-600 via-red-500 to-pink-600',
        'Food Service': 'from-yellow-600 via-orange-500 to-red-600',
        'Shopping': 'from-purple-600 via-pink-500 to-rose-600',
        'Photography': 'from-cyan-600 via-blue-500 to-indigo-600',
        'Cultural Experience': 'from-amber-600 via-yellow-500 to-orange-600',
        'Adventure Activity': 'from-red-600 via-rose-500 to-pink-600'
      };
      return gradients[type as keyof typeof gradients] || gradients['Tour Package'];
    };

    return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 group transform hover:-translate-y-2">
      <div className="relative h-56 overflow-hidden">
        {/* Use gradient background - real images will be integrated when available */}
        <div className={`w-full h-full bg-gradient-to-br ${getGradientBackground(service.service_type)}`}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
        
        {/* Service Type Badge */}
        <div className="absolute top-4 left-4">
          <span className="bg-white/90 backdrop-blur-sm text-gray-800 px-3 py-2 rounded-xl text-sm font-medium shadow-lg border border-white/50">
            {serviceTypeIcons[service.service_type] || '🎯'} {service.service_type}
          </span>
        </div>
        
        {/* Feature Badges */}
        <div className="absolute top-4 right-4 flex flex-col space-y-2">
          {service.is_featured && (
            <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg backdrop-blur-sm">
              ⭐ Featured
            </span>
          )}
          {service.pickup_available && (
            <span className="bg-gradient-to-r from-green-400 to-emerald-400 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg backdrop-blur-sm">
              🚐 Pickup
            </span>
          )}
        </div>
        
        {/* Service Info Overlay */}
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="text-xl font-bold mb-1 drop-shadow-lg">{service.name}</h3>
          {service.category && (
            <p className="text-sm opacity-90 drop-shadow">{service.category}</p>
          )}
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            {getRatingStars(service.average_rating)}
            <p className="text-sm text-gray-600 mt-1">
              {service.total_reviews} reviews • {service.total_bookings} bookings
            </p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-orange-600">
              {formatPrice(service.base_price, service.currency_code, service.pricing_type)}
            </p>
            <span className="text-xs text-gray-500 bg-purple-50 text-purple-700 px-2 py-1 rounded-full">
              {service.price_range}
            </span>
          </div>
        </div>

        <p className="text-gray-700 text-sm mb-4 line-clamp-2">
          {service.short_description || service.description}
        </p>

        {/* Service Details */}
        <div className="flex flex-wrap gap-2 mb-4 text-xs">
          {service.duration_hours && (
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
              ⏱️ {getDurationText(service.duration_hours)}
            </span>
          )}
          {service.max_capacity && (
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
              👥 Max {service.max_capacity}
            </span>
          )}
          {service.insurance_covered && (
            <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full">
              🛡️ Insured
            </span>
          )}
          {service.equipment_type && (
            <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
              ⚙️ {service.equipment_type}
            </span>
          )}
          {service.pickup_available && (
            <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
              🚐 Pickup
            </span>
          )}
          {service.requirements && service.requirements.length > 0 && (
            <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full">
              📋 Requirements
            </span>
          )}
        </div>

        <div className="flex space-x-2">
          <Link
            href={`/services/${service.slug}`}
            className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-2 px-4 rounded-lg text-center font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
          >
            View Details
          </Link>
          <button className="bg-red-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-red-600 transition-colors duration-200">
            💝 Save
          </button>
        </div>
      </div>
    </div>
  );
  };

  const ServiceListItem = ({ service }: { service: LocalService }) => (
    <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 flex">
      <div className="w-64 h-48 bg-gradient-to-br from-orange-500 to-red-500 relative flex-shrink-0">
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        <div className="absolute top-4 left-4">
          <span className="bg-white bg-opacity-90 text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
            {serviceTypeIcons[service.service_type] || '🎯'} {service.service_type}
          </span>
        </div>
      </div>

      <div className="flex-1 p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold mb-1">{service.name}</h3>
            {service.category && (
              <p className="text-gray-600 mb-2">{service.category}</p>
            )}
            {getRatingStars(service.average_rating)}
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-orange-600">
              {formatPrice(service.base_price, service.currency_code, service.pricing_type)}
            </p>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
              {service.price_range}
            </span>
          </div>
        </div>

        <p className="text-gray-700 mb-4 line-clamp-2">
          {service.short_description || service.description}
        </p>

        <div className="flex justify-between items-center">
          <div className="flex space-x-4 text-sm text-gray-600">
            {service.duration_hours && (
              <span>⏱️ {getDurationText(service.duration_hours)}</span>
            )}
            {service.max_capacity && (
              <span>👥 Max {service.max_capacity}</span>
            )}
            <span>💬 {service.total_reviews} reviews</span>
            <span>📋 {service.total_bookings} bookings</span>
          </div>
          
          <div className="flex space-x-2">
            <Link
              href={`/services/${service.slug}`}
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-2 px-6 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Local Services & Experiences 🎯
          </h1>
          <p className="text-xl mb-8 opacity-90">
            Discover amazing local services, tours, and activities across Nepal
          </p>
          
          {/* Quick Search Bar */}
          <div className="bg-white rounded-2xl p-6 text-gray-800 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Service Type</label>
                <select
                  value={filters.service_type || ''}
                  onChange={(e) => updateFilter('service_type', e.target.value || undefined)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">All Services</option>
                  {serviceTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  value={filters.category || ''}
                  onChange={(e) => updateFilter('category', e.target.value || undefined)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Price Range</label>
                <select
                  value={filters.price_range || ''}
                  onChange={(e) => updateFilter('price_range', e.target.value || undefined)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">All Prices</option>
                  {priceRanges.map(range => (
                    <option key={range} value={range}>{range}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-6 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
                >
                  🔍 More Filters {getActiveFilterCount() > 0 && `(${getActiveFilterCount()})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="bg-white border-b border-gray-200 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium mb-3">Minimum Rating</label>
                <select
                  value={filters.min_rating || ''}
                  onChange={(e) => updateFilter('min_rating', e.target.value ? parseFloat(e.target.value) : undefined)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Any Rating</option>
                  <option value="4.5">4.5+ ⭐</option>
                  <option value="4.0">4.0+ ⭐</option>
                  <option value="3.5">3.5+ ⭐</option>
                  <option value="3.0">3.0+ ⭐</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-3">Maximum Price (NPR)</label>
                <input
                  type="number"
                  value={filters.max_price || ''}
                  onChange={(e) => updateFilter('max_price', e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="e.g. 10000"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-3">Sort By</label>
                <select
                  value={filters.sort_by || 'rating'}
                  onChange={(e) => updateFilter('sort_by', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="rating">Best Rated</option>
                  <option value="price">Price: Low to High</option>
                  <option value="popularity">Most Popular</option>
                </select>
              </div>
              
              <div className="flex items-end space-x-2">
                <button
                  onClick={clearFilters}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowFilters(false)}
                  className="flex-1 bg-orange-500 text-white py-3 px-4 rounded-lg hover:bg-orange-600 transition-colors duration-200"
                >
                  Apply
                </button>
              </div>
            </div>
            
            <div className="mt-6">
              <label className="block text-sm font-medium mb-3">Special Features</label>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.pickup_available === true}
                    onChange={(e) => updateFilter('pickup_available', e.target.checked ? true : undefined)}
                    className="mr-2 rounded text-orange-500 focus:ring-orange-500"
                  />
                  <span className="text-sm">🚐 Pickup Available</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.insurance_covered === true}
                    onChange={(e) => updateFilter('insurance_covered', e.target.checked ? true : undefined)}
                    className="mr-2 rounded text-orange-500 focus:ring-orange-500"
                  />
                  <span className="text-sm">🛡️ Insurance Covered</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {loading ? 'Loading...' : `${services.length} Services Found`}
            </h2>
            {getActiveFilterCount() > 0 && (
              <p className="text-gray-600">
                {getActiveFilterCount()} filter{getActiveFilterCount() !== 1 ? 's' : ''} applied
              </p>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                  viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
                }`}
              >
                📱 Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                  viewMode === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
                }`}
              >
                📋 List
              </button>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-lg animate-pulse">
                <div className="h-48 bg-gray-300"></div>
                <div className="p-6">
                  <div className="h-6 bg-gray-300 rounded mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded mb-4"></div>
                  <div className="h-4 bg-gray-300 rounded mb-4"></div>
                  <div className="h-10 bg-gray-300 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Services Grid/List */}
        {!loading && services.length > 0 && (
          <>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map(service => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {services.map(service => (
                  <ServiceListItem key={service.id} service={service} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-12">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`px-4 py-2 rounded-lg ${
                      page === pageNum
                        ? 'bg-purple-500 text-white'
                        : 'border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!loading && services.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No services found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your filters or search criteria</p>
            <button
              onClick={clearFilters}
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-6 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* AI Assistant Floating Button */}
        <button
          onClick={() => setShowAIAssistant(true)}
          className="fixed bottom-6 right-6 w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center group z-50 hover:scale-105"
          aria-label="Open Services Assistant"
        >
          <div className="text-lg font-bold mb-1 group-hover:scale-110 transition-transform">
            AI
          </div>
          <div className="text-xs font-medium opacity-90 group-hover:opacity-100 transition-opacity">
            Learn More
          </div>
        </button>

        {/* Newsletter Section */}
        <section className="py-20 bg-orange-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Discover Amazing Local Services<br />
              and Exclusive Offers
            </h2>
            <div className="flex max-w-md mx-auto">
              <input 
                type="email" 
                placeholder="Your email" 
                className="flex-1 px-6 py-3 rounded-l-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-r-full font-semibold">
                Subscribe
              </button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <div className="flex items-center space-x-2 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-lg">N</span>
                  </div>
                  <span className="text-gray-900 font-bold text-2xl">Travel Tribe</span>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Discover amazing local services and experiences across Nepal.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Services</h4>
                <ul className="space-y-2">
                  <li><Link href="/services" className="text-gray-600 hover:text-gray-900">Local Services</Link></li>
                  <li><Link href="/guides" className="text-gray-600 hover:text-gray-900">Expert Guides</Link></li>
                  <li><Link href="/accommodations" className="text-gray-600 hover:text-gray-900">Accommodations</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Support</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="text-gray-600 hover:text-gray-900">Help Center</a></li>
                  <li><a href="#" className="text-gray-600 hover:text-gray-900">Contact Us</a></li>
                  <li><a href="#" className="text-gray-600 hover:text-gray-900">Service Guidelines</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Company</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="text-gray-600 hover:text-gray-900">About Us</a></li>
                  <li><a href="#" className="text-gray-600 hover:text-gray-900">Careers</a></li>
                  <li><a href="#" className="text-gray-600 hover:text-gray-900">Partners</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-200 mt-12 pt-8 text-center text-gray-500">
              <p>All rights reserved @traveltribe.com</p>
            </div>
          </div>
        </footer>

        {/* AI Assistant */}
        {showAIAssistant && (
          <ServicesAssistant
            services={services}
            filters={filters}
            location="Nepal" // Could be made dynamic based on filters
            onClose={() => setShowAIAssistant(false)}
          />
        )}
      </div>
    </div>
  );
}

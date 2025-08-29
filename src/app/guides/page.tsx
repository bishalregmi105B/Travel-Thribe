'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/api';
import { GuideService } from '@/lib/types';
import BookingModal from '@/components/BookingModal';
import GuidesAssistant from '@/components/ai/adapters/tourism/GuidesAssistant';
import Header from '@/components/Header';

interface GuideFilters {
  guide_type?: string;
  base_location?: string;
  min_rating?: number;
  max_daily_rate?: number;
  min_experience?: number;
  availability_status?: string;
  first_aid_certified?: boolean;
  insurance_coverage?: boolean;
  sort_by?: string;
}

const guideTypeIcons: Record<string, string> = {
  'Trekking Guide': '🥾',
  'Cultural Guide': '🏛️',
  'Wildlife Guide': '🦌',
  'Mountain Guide': '⛰️',
  'City Guide': '🏙️',
  'Adventure Guide': '🏔️',
  'Photography Guide': '📸'
};

export default function GuidesPage() {
  const [guides, setGuides] = useState<GuideService[]>([]);
  const [guideTypes, setGuideTypes] = useState<string[]>([]);
  const [baseLocations, setBaseLocations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedGuide, setSelectedGuide] = useState<GuideService | null>(null);
  const [filters, setFilters] = useState<GuideFilters>({
    sort_by: 'rating'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    loadGuideTypes();
  }, []);

  useEffect(() => {
    loadGuides();
  }, [filters, page]);

  const loadGuideTypes = async () => {
    try {
      // Mock guide types data - replace with actual API call when available
      const mockGuideTypes = [
        'Trekking Guide', 'Cultural Guide', 'Wildlife Guide', 'Mountain Guide',
        'City Guide', 'Adventure Guide', 'Photography Guide'
      ];
      const mockBaseLocations = [
        'Kathmandu', 'Pokhara', 'Chitwan', 'Lumbini', 'Everest Region',
        'Annapurna Region', 'Langtang Region', 'Manaslu Region'
      ];
      
      setGuideTypes(mockGuideTypes);
      setBaseLocations(mockBaseLocations);
    } catch (error) {
      console.error('Failed to load guide types:', error);
    }
  };

  const loadGuides = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getGuideServices({
        ...filters,
        page,
        per_page: 12
      });
      
      if (response.guides) {
        setGuides(response.guides);
        setTotalPages(response.pagination.pages || 0);
      } else {
        setGuides([]);
      }
    } catch (error) {
      console.error('Failed to load guides:', error);
      setError('Failed to load guides');
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key: keyof GuideFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ sort_by: 'rating' });
    setPage(1);
  };

  const handleBookGuide = (guide: GuideService) => {
    setSelectedGuide(guide);
    setIsBookingModalOpen(true);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.guide_type) count++;
    if (filters.base_location) count++;
    if (filters.min_rating) count++;
    if (filters.max_daily_rate) count++;
    if (filters.min_experience) count++;
    if (filters.availability_status) count++;
    if (filters.first_aid_certified !== undefined) count++;
    if (filters.insurance_coverage !== undefined) count++;
    return count;
  };

  const formatPrice = (price?: number, currency = 'NPR') => {
    if (!price) return 'Rate on request';
    return `${currency} ${price.toLocaleString()}/day`;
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

  const getAvailabilityBadge = (status: string) => {
    const badges: Record<string, { color: string; text: string }> = {
      'Available': { color: 'bg-green-100 text-green-800', text: '✅ Available' },
      'Busy': { color: 'bg-yellow-100 text-yellow-800', text: '⏳ Busy' },
      'On Trip': { color: 'bg-blue-100 text-blue-800', text: '🎒 On Trip' },
      'Unavailable': { color: 'bg-red-100 text-red-800', text: '❌ Unavailable' }
    };
    
    const badge = badges[status] || badges['Available'];
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  const GuideCard = ({ guide }: { guide: GuideService }) => {
    // Generate a beautiful mountain/trekking background based on guide type
    const getBackgroundImage = (guideType: string) => {
      const backgrounds = {
        'Trekking Guide': 'https://images.unsplash.com/photo-1464822759844-d150ad6c2aae?w=500&h=300&fit=crop&crop=center&auto=format',
        'Cultural Guide': 'https://images.unsplash.com/photo-1539650116574-75c0c6d89bf4?w=500&h=300&fit=crop&crop=center&auto=format',
        'Wildlife Guide': 'https://images.unsplash.com/photo-1549366021-9f761d040a94?w=500&h=300&fit=crop&crop=center&auto=format',
        'Mountain Guide': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop&crop=center&auto=format',
        'City Guide': 'https://images.unsplash.com/photo-1570939274717-7eda259b50ed?w=500&h=300&fit=crop&crop=center&auto=format',
        'Adventure Guide': 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=500&h=300&fit=crop&crop=center&auto=format',
        'Photography Guide': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop&crop=center&auto=format'
      };
      return backgrounds[guideType as keyof typeof backgrounds] || backgrounds['Trekking Guide'];
    };

    return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 group transform hover:-translate-y-2">
      <div className="relative h-56 overflow-hidden">
        {/* Use real guide photo as background if available, otherwise use gradient */}
        {guide.photo_url ? (
          <img 
            src={guide.photo_url}
            alt={`${guide.guide_name} - ${guide.guide_type}`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            onError={(e) => {
              // If image fails, hide it and show gradient
              e.currentTarget.style.display = 'none';
              const gradientDiv = e.currentTarget.nextElementSibling as HTMLElement;
              if (gradientDiv) gradientDiv.style.display = 'block';
            }}
          />
        ) : null}
        {/* Gradient fallback when no image */}
        <div className={`w-full h-full bg-gradient-to-br from-orange-600 via-orange-500 to-red-600 ${guide.photo_url ? 'hidden' : 'block'}`}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
        
        {/* Guide Photo - Floating Style */}
        <div className="absolute top-4 left-4">
          <div className="relative w-16 h-16 group">
            <div className="w-full h-full bg-white/90 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl shadow-lg border-2 border-white/50">
              {guide.photo_url ? (
                <img 
                  src={guide.photo_url} 
                  alt={guide.guide_name} 
                  className="w-full h-full rounded-2xl object-cover" 
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const nextSibling = e.currentTarget.nextElementSibling as HTMLElement;
                    if (nextSibling) nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div className={`w-full h-full rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold ${guide.photo_url ? 'hidden' : 'flex'}`}>
                {guide.guide_name.charAt(0)}
              </div>
            </div>
          </div>
        </div>
        
        {/* Status Badges */}
        <div className="absolute top-4 right-4 flex flex-col space-y-2">
          {getAvailabilityBadge(guide.availability_status)}
          {guide.is_featured && (
            <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg backdrop-blur-sm">
              ⭐ Featured
            </span>
          )}
        </div>
        
        {/* Guide Info Overlay */}
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="text-xl font-bold mb-1 drop-shadow-lg">{guide.guide_name}</h3>
          <div className="flex items-center space-x-2 text-sm">
            <span className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded-lg">
              {guideTypeIcons[guide.guide_type] || '🎯'} {guide.guide_type}
            </span>
          </div>
          {guide.base_location && (
            <p className="text-xs opacity-90 mt-1 flex items-center">
              <span className="mr-1">📍</span> {guide.base_location}
            </p>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            {getRatingStars(guide.average_rating)}
            <p className="text-sm text-gray-600 mt-1">
              {guide.total_reviews} reviews • {guide.total_trips} trips
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-orange-600">
              {formatPrice(guide.daily_rate, guide.currency_code)}
            </p>
            <p className="text-xs text-gray-500">
              Success: {guide.success_rate.toFixed(1)}%
            </p>
          </div>
        </div>

        <p className="text-gray-700 text-sm mb-4 line-clamp-2">
          {guide.bio}
        </p>

        {/* Experience & Certifications */}
        <div className="flex flex-wrap gap-2 mb-4 text-xs">
          {guide.experience_years && (
            <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full">
              🎓 {guide.experience_years}y exp
            </span>
          )}
          {guide.first_aid_certified && (
            <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full">
              🏥 First Aid
            </span>
          )}
          {guide.insurance_coverage && (
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
              🛡️ Insured
            </span>
          )}
          {guide.emergency_training && (
            <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full">
              🚨 Emergency
            </span>
          )}
        </div>

        {/* Languages */}
        {guide.languages && guide.languages.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-600 mb-1">Languages:</p>
            <div className="flex flex-wrap gap-1">
              {guide.languages.slice(0, 3).map((lang, index) => (
                <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                  {typeof lang === 'string' ? lang : lang.language}
                </span>
              ))}
              {guide.languages.length > 3 && (
                <span className="text-xs text-gray-500">+{guide.languages.length - 3} more</span>
              )}
            </div>
          </div>
        )}

        <div className="flex space-x-2">
          <Link
            href={`/guides/${guide.slug}`}
            className="flex-1 bg-orange-500 text-white py-2 px-4 rounded-lg text-center font-medium hover:bg-orange-600 transition-all duration-200"
          >
            View Profile
          </Link>
          <button 
            onClick={() => handleBookGuide(guide)}
            className="bg-orange-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-orange-600 transition-colors duration-200"
          >
            🥾 Book
          </button>
        </div>
      </div>
    </div>
  );
  };

  const GuideListItem = ({ guide }: { guide: GuideService }) => (
    <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 flex">
      <div className="w-64 h-48 bg-gradient-to-br from-orange-500 to-red-500 relative flex-shrink-0">
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        <div className="absolute top-4 left-4">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-2xl">
            {guide.photo_url ? (
              <img src={guide.photo_url} alt={guide.guide_name} className="w-full h-full rounded-full object-cover" />
            ) : (
              '👤'
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-xl font-bold">{guide.guide_name}</h3>
              {getAvailabilityBadge(guide.availability_status)}
            </div>
            <p className="text-gray-600 mb-2">
              {guideTypeIcons[guide.guide_type] || '🎯'} {guide.guide_type}
              {guide.base_location && ` • 📍 ${guide.base_location}`}
            </p>
            {getRatingStars(guide.average_rating)}
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-orange-600">
              {formatPrice(guide.daily_rate, guide.currency_code)}
            </p>
            <p className="text-sm text-gray-500">
              Success: {guide.success_rate.toFixed(1)}%
            </p>
          </div>
        </div>

        <p className="text-gray-700 mb-4 line-clamp-2">
          {guide.bio}
        </p>

        <div className="flex justify-between items-center">
          <div className="flex space-x-4 text-sm text-gray-600">
            {guide.experience_years && (
              <span>🎓 {guide.experience_years} years exp</span>
            )}
            <span>💬 {guide.total_reviews} reviews</span>
            <span>🎒 {guide.total_trips} trips</span>
            {guide.max_group_size && (
              <span>👥 Max {guide.max_group_size}</span>
            )}
          </div>
          
          <div className="flex space-x-2">
                      <Link
            href={`/guides/${guide.slug}`}
            className="bg-orange-500 text-white py-2 px-6 rounded-lg font-medium hover:bg-orange-600 transition-all duration-200"
          >
            View Profile
          </Link>
          <button 
            onClick={() => handleBookGuide(guide)}
            className="bg-red-500 text-white py-2 px-6 rounded-lg font-medium hover:bg-red-600 transition-colors duration-200"
          >
            🥾 Book Guide
          </button>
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
            Expert Local Guides 🥾
          </h1>
          <p className="text-xl mb-8 opacity-90">
            Connect with experienced, certified guides for your Nepal adventure
          </p>
          
          {/* Quick Search Bar */}
          <div className="bg-white rounded-2xl p-6 text-gray-800 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Guide Type</label>
                <select
                  value={filters.guide_type || ''}
                  onChange={(e) => updateFilter('guide_type', e.target.value || undefined)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">All Guides</option>
                  {guideTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Location</label>
                <select
                  value={filters.base_location || ''}
                  onChange={(e) => updateFilter('base_location', e.target.value || undefined)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">All Locations</option>
                  {baseLocations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Availability</label>
                <select
                  value={filters.availability_status || ''}
                  onChange={(e) => updateFilter('availability_status', e.target.value || undefined)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Any Status</option>
                  <option value="Available">Available</option>
                  <option value="Busy">Busy</option>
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
                <label className="block text-sm font-medium mb-3">Max Daily Rate (NPR)</label>
                <input
                  type="number"
                  value={filters.max_daily_rate || ''}
                  onChange={(e) => updateFilter('max_daily_rate', e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="e.g. 5000"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-3">Min Experience (Years)</label>
                <select
                  value={filters.min_experience || ''}
                  onChange={(e) => updateFilter('min_experience', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Any Experience</option>
                  <option value="1">1+ years</option>
                  <option value="3">3+ years</option>
                  <option value="5">5+ years</option>
                  <option value="10">10+ years</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-3">Sort By</label>
                <select
                  value={filters.sort_by || 'rating'}
                  onChange={(e) => updateFilter('sort_by', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="rating">Best Rated</option>
                  <option value="experience">Most Experienced</option>
                  <option value="price">Price: Low to High</option>
                  <option value="trips">Most Trips</option>
                </select>
              </div>
            </div>
            
            <div className="mt-6">
              <label className="block text-sm font-medium mb-3">Certifications & Skills</label>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.first_aid_certified === true}
                    onChange={(e) => updateFilter('first_aid_certified', e.target.checked ? true : undefined)}
                    className="mr-2 rounded text-blue-500 focus:ring-orange-500"
                  />
                  <span className="text-sm">🏥 First Aid Certified</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.insurance_coverage === true}
                    onChange={(e) => updateFilter('insurance_coverage', e.target.checked ? true : undefined)}
                    className="mr-2 rounded text-blue-500 focus:ring-orange-500"
                  />
                  <span className="text-sm">🛡️ Insurance Coverage</span>
                </label>
              </div>

              <div className="flex space-x-2 mt-4">
                <button
                  onClick={clearFilters}
                  className="bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowFilters(false)}
                  className="bg-emerald-500 text-white py-2 px-4 rounded-lg hover:bg-emerald-600 transition-colors duration-200"
                >
                  Apply Filters
                </button>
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
              {loading ? 'Loading...' : `${guides.length} Guides Found`}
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

        {/* Guides Grid/List */}
        {!loading && guides.length > 0 && (
          <>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {guides.map(guide => (
                  <GuideCard key={guide.id} guide={guide} />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {guides.map(guide => (
                  <GuideListItem key={guide.id} guide={guide} />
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
                        ? 'bg-emerald-500 text-white'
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
        {!loading && guides.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🥾</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No guides found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your filters or search criteria</p>
            <button
              onClick={clearFilters}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 px-6 rounded-lg font-medium hover:from-emerald-600 hover:to-teal-600 transition-all duration-200"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {selectedGuide && (
        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={() => {
            setIsBookingModalOpen(false);
            setSelectedGuide(null);
          }}
          service={{
            id: selectedGuide?.id || 0,
            name: selectedGuide?.guide_name || '',
            type: 'guide_service',
            price: selectedGuide?.daily_rate || 0,
            currency: selectedGuide?.currency_code || 'NPR',
            description: selectedGuide?.bio || ''
          }}
        />
      )}

      {/* AI Assistant Floating Button */}
      <button
        onClick={() => setShowAIAssistant(true)}
        className="fixed bottom-6 right-6 w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center group z-50 hover:scale-105"
        aria-label="Open Guides Assistant"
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
            Get Updates on Expert Guides<br />
            and Special Offers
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
                Connect with expert local guides for your Nepal adventure.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Services</h4>
              <ul className="space-y-2">
                <li><Link href="/guides" className="text-gray-600 hover:text-gray-900">Expert Guides</Link></li>
                <li><Link href="/accommodations" className="text-gray-600 hover:text-gray-900">Accommodations</Link></li>
                <li><Link href="/services" className="text-gray-600 hover:text-gray-900">Local Services</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Help Center</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Contact Us</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Safety Guidelines</a></li>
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
        <GuidesAssistant
          guides={guides}
          filters={filters}
          location="Nepal" // Could be made dynamic based on filters
          onClose={() => setShowAIAssistant(false)}
        />
      )}
    </div>
  );
}

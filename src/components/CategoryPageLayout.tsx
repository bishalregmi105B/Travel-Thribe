'use client';

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Place, PlaceCategory } from "../lib/types";

interface CategoryPageLayoutProps {
  category: PlaceCategory;
  places: Place[];
  children?: React.ReactNode;
}

export default function CategoryPageLayout({ category, places, children }: CategoryPageLayoutProps) {
  const [filteredPlaces, setFilteredPlaces] = useState<Place[]>(places);
  const [sortBy, setSortBy] = useState('popularity');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [compareList, setCompareList] = useState<Set<number>>(new Set());
  
  // Enhanced Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);
  const [ratingFilter, setRatingFilter] = useState(0);
  const [durationFilter, setDurationFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [activityTypeFilter, setActivityTypeFilter] = useState('all');
  const [seasonFilter, setSeasonFilter] = useState('all');
  const [groupSizeFilter, setGroupSizeFilter] = useState('all');

  useEffect(() => {
    let filtered = places;

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(place => 
        place.name.toLowerCase().includes(query) ||
        (place.short_description && place.short_description.toLowerCase().includes(query)) ||
        (place.full_description && place.full_description.toLowerCase().includes(query)) ||
        (place.city_name && place.city_name.toLowerCase().includes(query)) ||
        (place.address && place.address.toLowerCase().includes(query))
      );
    }

    // Filter by difficulty
    if (difficultyFilter !== 'all') {
      filtered = filtered.filter(place => place.difficulty_level.toLowerCase() === difficultyFilter.toLowerCase());
    }

    // Filter by price type
    if (priceFilter === 'free') {
      filtered = filtered.filter(place => place.is_free);
    } else if (priceFilter === 'paid') {
      filtered = filtered.filter(place => !place.is_free);
    }

    // Filter by price range
    filtered = filtered.filter(place => {
      const price = place.is_free ? 0 : place.entry_fee || 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // Filter by rating
    if (ratingFilter > 0) {
      filtered = filtered.filter(place => place.average_rating >= ratingFilter);
    }

    // Filter by duration
    if (durationFilter !== 'all') {
      filtered = filtered.filter(place => {
        const duration = place.estimated_duration?.toLowerCase() || '';
        switch (durationFilter) {
          case 'short': return duration.includes('hour') || duration.includes('2-3');
          case 'half-day': return duration.includes('half');
          case 'full-day': return duration.includes('full') || duration.includes('day') && !duration.includes('multi');
          case 'multi-day': return duration.includes('days') || duration.includes('7-10') || duration.includes('week');
          default: return true;
        }
      });
    }

    // Filter by location
    if (locationFilter !== 'all') {
      filtered = filtered.filter(place => place.city_name && place.city_name.toLowerCase().includes(locationFilter.toLowerCase()));
    }

    // Filter by activity type (based on category and name patterns)
    if (activityTypeFilter !== 'all') {
      filtered = filtered.filter(place => {
        const name = place.name.toLowerCase();
        switch (activityTypeFilter) {
          case 'aerial': return name.includes('paragliding') || name.includes('skydiving') || name.includes('ultralight');
          case 'water': return name.includes('rafting') || name.includes('kayaking') || name.includes('canyon');
          case 'mountain': return name.includes('climbing') || name.includes('skiing') || name.includes('mountain');
          case 'land': return name.includes('biking') || name.includes('zipline') || name.includes('bungee');
          default: return true;
        }
      });
    }

    // Sort places
    filtered = filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.average_rating - a.average_rating;
        case 'price-low':
          const priceA = a.is_free ? 0 : a.entry_fee || 0;
          const priceB = b.is_free ? 0 : b.entry_fee || 0;
          return priceA - priceB;
        case 'price-high':
          const priceA2 = a.is_free ? 0 : a.entry_fee || 0;
          const priceB2 = b.is_free ? 0 : b.entry_fee || 0;
          return priceB2 - priceA2;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'reviews':
          return b.total_reviews - a.total_reviews;
        case 'popularity':
        default:
          return b.popularity_score - a.popularity_score;
      }
    });

    setFilteredPlaces(filtered);
  }, [places, searchQuery, sortBy, difficultyFilter, priceFilter, priceRange, ratingFilter, durationFilter, locationFilter, activityTypeFilter, seasonFilter, groupSizeFilter]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'challenging': return 'bg-orange-100 text-orange-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const toggleFavorite = (placeId: number) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(placeId)) {
        newFavorites.delete(placeId);
      } else {
        newFavorites.add(placeId);
      }
      return newFavorites;
    });
  };

  const toggleCompare = (placeId: number) => {
    setCompareList(prev => {
      const newCompareList = new Set(prev);
      if (newCompareList.has(placeId)) {
        newCompareList.delete(placeId);
      } else if (newCompareList.size < 3) { // Limit to 3 items for comparison
        newCompareList.add(placeId);
      }
      return newCompareList;
    });
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setDifficultyFilter('all');
    setPriceFilter('all');
    setPriceRange([0, 500000]);
    setRatingFilter(0);
    setDurationFilter('all');
    setLocationFilter('all');
    setActivityTypeFilter('all');
    setSeasonFilter('all');
    setGroupSizeFilter('all');
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (searchQuery.trim()) count++;
    if (difficultyFilter !== 'all') count++;
    if (priceFilter !== 'all') count++;
    if (priceRange[0] > 0 || priceRange[1] < 500000) count++;
    if (ratingFilter > 0) count++;
    if (durationFilter !== 'all') count++;
    if (locationFilter !== 'all') count++;
    if (activityTypeFilter !== 'all') count++;
    if (seasonFilter !== 'all') count++;
    if (groupSizeFilter !== 'all') count++;
    return count;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">N</span>
              </div>
              <span className="text-gray-900 font-bold text-2xl">Travel Tribe</span>
            </Link>
            <div className="hidden md:flex space-x-8">
              <Link href="/mountains" className="text-gray-600 hover:text-gray-900 font-medium">Mountains</Link>
              <Link href="/culture" className="text-gray-600 hover:text-gray-900 font-medium">Culture</Link>
              <Link href="/wildlife" className="text-gray-600 hover:text-gray-900 font-medium">Wildlife</Link>
              <Link href="/adventure" className="text-gray-600 hover:text-gray-900 font-medium">Adventure</Link>
            </div>
            <button className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium">
              Sign up
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-orange-50 to-red-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center space-x-2 bg-white rounded-full px-6 py-2 shadow-sm mb-6">
              <span className="text-3xl">{category.icon}</span>
              <span className="text-orange-600 font-medium uppercase tracking-wide">{category.name}</span>
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
              {category.name}
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              {category.description}
            </p>
            <div className="flex flex-wrap justify-center items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                <span>{filteredPlaces.length} places</span>
              </div>
              <div className="flex items-center space-x-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span>Average {(filteredPlaces.reduce((sum, place) => sum + place.average_rating, 0) / filteredPlaces.length || 0).toFixed(1)} rating</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Search and Filters */}
      <section className="bg-white border-b sticky top-[73px] z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {/* Main Search Bar */}
          <div className="flex flex-col lg:flex-row gap-4 mb-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder={`Search ${category.name.toLowerCase()} activities...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            {/* View Mode Toggle */}
            <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'map' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${showFilters ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
                </svg>
                <span>Filters</span>
                {getActiveFiltersCount() > 0 && (
                  <span className="bg-orange-500 text-white text-xs rounded-full px-2 py-0.5">{getActiveFiltersCount()}</span>
                )}
              </button>

              <div className="text-sm text-gray-600">
                <span className="font-medium">{filteredPlaces.length}</span> of {places.length} places
              </div>

              {getActiveFiltersCount() > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                >
                  Clear all filters
                </button>
              )}
            </div>

            <div className="flex items-center space-x-4">
              {compareList.size > 0 && (
                <button className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span>Compare ({compareList.size})</span>
                </button>
              )}

              <div>
                <label className="text-sm font-medium text-gray-700 mr-2">Sort:</label>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="popularity">Popularity</option>
                  <option value="rating">Rating</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="reviews">Most Reviewed</option>
                  <option value="name">Name A-Z</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>
          </div>

          {/* Advanced Filters Panel */}
          {showFilters && (
            <div className="mt-6 p-6 bg-gray-50 rounded-lg border">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Difficulty Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty Level</label>
                  <select 
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="all">All Levels</option>
                    <option value="easy">Easy</option>
                    <option value="moderate">Moderate</option>
                    <option value="challenging">Challenging</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>

                {/* Price Range Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price Range (NPR)</label>
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="0"
                      max="500000"
                      step="1000"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>NPR 0</span>
                      <span>NPR {priceRange[1].toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Rating Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Rating</label>
                  <select 
                    value={ratingFilter}
                    onChange={(e) => setRatingFilter(parseFloat(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="0">Any Rating</option>
                    <option value="3">3+ Stars</option>
                    <option value="4">4+ Stars</option>
                    <option value="4.5">4.5+ Stars</option>
                  </select>
                </div>

                {/* Duration Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                  <select 
                    value={durationFilter}
                    onChange={(e) => setDurationFilter(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="all">Any Duration</option>
                    <option value="short">2-3 Hours</option>
                    <option value="half-day">Half Day</option>
                    <option value="full-day">Full Day</option>
                    <option value="multi-day">Multi-Day</option>
                  </select>
                </div>

                {/* Activity Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Activity Type</label>
                  <select 
                    value={activityTypeFilter}
                    onChange={(e) => setActivityTypeFilter(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="all">All Types</option>
                    <option value="aerial">Aerial Sports</option>
                    <option value="water">Water Sports</option>
                    <option value="mountain">Mountain Sports</option>
                    <option value="land">Land Adventures</option>
                  </select>
                </div>

                {/* Location Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <select 
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="all">All Locations</option>
                    <option value="kathmandu">Kathmandu</option>
                    <option value="pokhara">Pokhara</option>
                    <option value="chitwan">Chitwan</option>
                    <option value="everest">Everest Region</option>
                  </select>
                </div>

                {/* Season Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Best Season</label>
                  <select 
                    value={seasonFilter}
                    onChange={(e) => setSeasonFilter(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="all">Year Round</option>
                    <option value="spring">Spring (Mar-May)</option>
                    <option value="summer">Summer (Jun-Aug)</option>
                    <option value="autumn">Autumn (Sep-Nov)</option>
                    <option value="winter">Winter (Dec-Feb)</option>
                  </select>
                </div>

                {/* Free/Paid Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pricing</label>
                  <select 
                    value={priceFilter}
                    onChange={(e) => setPriceFilter(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="all">All</option>
                    <option value="free">Free Only</option>
                    <option value="paid">Paid Only</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Places Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredPlaces.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 4H7a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v12a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No places found</h3>
              <p className="text-gray-600">Try adjusting your filters to see more results.</p>
            </div>
          ) : viewMode === 'map' ? (
            /* Map View */
            <div className="bg-white rounded-xl shadow-sm border p-6 text-center">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">Interactive Map View</h3>
              <p className="text-gray-600 mb-6">Coming soon! View all {filteredPlaces.length} places on an interactive map.</p>
              <button
                onClick={() => setViewMode('grid')}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                Switch to Grid View
              </button>
            </div>
          ) : viewMode === 'list' ? (
            /* List View */
            <div className="space-y-4">
              {filteredPlaces.map((place) => (
                <div key={place.id} className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden">
                        {place.image_url || place.primary_image || place.images?.[0] ? (
                          <img 
                            src={place.image_url || place.primary_image?.url || place.images?.[0]?.url} 
                            alt={place.primary_image?.alt_text || place.images?.[0]?.alt_text || place.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://picsum.photos/200/200?random=${place.id}`;
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-2xl">{category.icon || '🏞️'}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <Link href={`/places/${place.slug}`} className="group">
                              <h3 className="text-lg font-semibold text-gray-900 mb-1 group-hover:text-orange-600 transition-colors">
                                {place.name}
                              </h3>
                            </Link>
                            
                            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                              <span className="flex items-center">
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                </svg>
                                {place.city_name}
                              </span>
                              <span className="flex items-center">
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {place.estimated_duration || 'Full day'}
                              </span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(place.difficulty_level)}`}>
                                {place.difficulty_level}
                              </span>
                            </div>
                            
                            <p className="text-gray-600 text-sm mb-3 line-clamp-2">{place.short_description}</p>
                            
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-1">
                                <span className="text-yellow-400">★</span>
                                <span className="text-sm font-medium">{place.average_rating.toFixed(1)}</span>
                                <span className="text-sm text-gray-500">({place.total_reviews})</span>
                              </div>
                              <div className="text-lg font-bold text-gray-900">
                                {place.is_free ? 'Free' : place.entry_fee ? `${place.currency_code} ${place.entry_fee}` : 'Visit'}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2 ml-4">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                toggleFavorite(place.id);
                              }}
                              className={`p-2 rounded-full transition-colors ${favorites.has(place.id) ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-400 hover:text-red-500'}`}
                            >
                              <svg className="w-5 h-5" fill={favorites.has(place.id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                            </button>
                            
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                toggleCompare(place.id);
                              }}
                              disabled={compareList.size >= 3 && !compareList.has(place.id)}
                              className={`p-2 rounded-full transition-colors ${compareList.has(place.id) ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400 hover:text-blue-500'} disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Grid View - Enhanced */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPlaces.map((place, index) => {
                const gradients = [
                  'from-blue-400 to-blue-600',
                  'from-red-400 to-red-600', 
                  'from-orange-400 to-orange-600',
                  'from-green-400 to-green-600',
                  'from-purple-400 to-purple-600',
                  'from-pink-400 to-pink-600',
                  'from-indigo-400 to-indigo-600',
                  'from-teal-400 to-teal-600',
                  'from-cyan-400 to-cyan-600',
                ];
                
                return (
                  <div key={place.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all group">
                    <div className={`h-64 bg-gradient-to-br ${gradients[index % gradients.length]} relative`}>
                      {place.image_url || place.primary_image || place.images?.[0] ? (
                        <img 
                          src={place.image_url || place.primary_image?.url || place.images?.[0]?.url} 
                          alt={place.primary_image?.alt_text || place.images?.[0]?.alt_text || place.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
                          <div className="text-white text-6xl opacity-50">{category.icon || '🏞️'}</div>
                        </div>
                      )}
                      
                      {/* Action Buttons */}
                      <div className="absolute top-4 right-4 flex space-x-2">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            toggleFavorite(place.id);
                          }}
                          className={`p-2 rounded-full backdrop-blur-sm transition-colors ${favorites.has(place.id) ? 'bg-red-500 text-white' : 'bg-white bg-opacity-80 text-gray-700 hover:bg-red-500 hover:text-white'}`}
                        >
                          <svg className="w-4 h-4" fill={favorites.has(place.id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            toggleCompare(place.id);
                          }}
                          disabled={compareList.size >= 3 && !compareList.has(place.id)}
                          className={`p-2 rounded-full backdrop-blur-sm transition-colors ${compareList.has(place.id) ? 'bg-blue-500 text-white' : 'bg-white bg-opacity-80 text-gray-700 hover:bg-blue-500 hover:text-white'} disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                        </button>
                      </div>
                      
                      <div className="absolute bottom-4 left-4 text-white">
                        <div className="text-sm opacity-90">{place.city_name}, {place.country_name}</div>
                        <div className="text-2xl font-bold">
                          {place.is_free ? 'Free' : place.entry_fee ? `${place.currency_code} ${place.entry_fee}` : 'Visit'}
                        </div>
                      </div>
                      
                      <div className="absolute top-4 left-4 flex flex-col space-y-2">
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(place.difficulty_level)}`}>
                          {place.difficulty_level}
                        </div>
                        <div className="bg-white bg-opacity-90 rounded-lg px-2 py-1">
                          <div className="flex items-center space-x-1">
                            <span className="text-yellow-400">★</span>
                            <span className="text-sm font-medium text-gray-900">{place.average_rating.toFixed(1)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <Link href={`/places/${place.slug}`} className="group">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">{place.name}</h3>
                      </Link>
                      <p className="text-gray-600 mb-4 line-clamp-2">{place.short_description}</p>
                      
                      <div className="flex items-center justify-between text-sm mb-4">
                        <span className="text-gray-600 flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {place.estimated_duration || 'Full day'}
                        </span>
                        <div className="flex items-center space-x-1 text-gray-500">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>{place.total_reviews} reviews</span>
                        </div>
                      </div>
                      
                      {/* Enhanced Details */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {place.amenities && place.amenities.length > 0 && (
                            <div className="flex items-center space-x-1 text-xs text-gray-500">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              <span>{place.amenities.length} amenities</span>
                            </div>
                          )}
                        </div>
                        
                        <Link 
                          href={`/places/${place.slug}`}
                          className="px-4 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 transition-colors"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {children}

      {/* CTA Section */}
      <section className="py-20 bg-orange-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to explore {category.name.toLowerCase()}?
          </h2>
          <p className="text-gray-600 mb-8">Join thousands of travelers who have discovered the beauty of Nepal.</p>
          <div className="flex justify-center space-x-4">
            <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold">
              Plan Your Trip
            </button>
            <Link href="/" className="bg-white hover:bg-gray-50 text-gray-900 px-8 py-3 rounded-lg font-semibold border">
              Explore More
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <Link href="/" className="flex items-center space-x-2 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">N</span>
                </div>
                <span className="text-gray-900 font-bold text-2xl">Travel Tribe</span>
              </Link>
              <p className="text-gray-600 leading-relaxed">
                Discover the beauty of Nepal with AI-powered recommendations.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Categories</h4>
              <ul className="space-y-2">
                <li><Link href="/mountains" className="text-gray-600 hover:text-gray-900">Mountains</Link></li>
                <li><Link href="/culture" className="text-gray-600 hover:text-gray-900">Culture</Link></li>
                <li><Link href="/wildlife" className="text-gray-600 hover:text-gray-900">Wildlife</Link></li>
                <li><Link href="/adventure" className="text-gray-600 hover:text-gray-900">Adventure</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Help Center</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Contact Us</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Connect</h4>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors">
                  <span className="text-gray-600">f</span>
                </div>
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors">
                  <span className="text-gray-600">t</span>
                </div>
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors">
                  <span className="text-gray-600">i</span>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-12 pt-8 text-center text-gray-500">
            <p>© 2024 Travel Tribe. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

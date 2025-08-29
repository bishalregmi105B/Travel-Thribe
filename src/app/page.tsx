'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Place, Country, DashboardStats } from "../lib/types";
import { apiClient } from "../lib/api";
import Header from "../components/Header";
import { HomepageAssistant } from "../components/ai/adapters/tourism";

export default function Home() {
  const [featuredPlaces, setFeaturedPlaces] = useState<Place[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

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
    return `https://picsum.photos/800/600?random=${place.id}`;
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Load data from API - get more featured places now since we're displaying more
        const [featuredResponse, countriesResponse] = await Promise.all([
          apiClient.getFeaturedPlaces(20),
          apiClient.getCountries({ per_page: 10 })
        ]);
        
        // Ensure we have arrays for safe rendering
        setFeaturedPlaces(Array.isArray(featuredResponse) ? featuredResponse : []);
        setCountries(Array.isArray(countriesResponse?.countries) ? countriesResponse.countries : []);
        
      } catch (error) {
        console.error('Failed to load data:', error);
        setError(error instanceof Error ? error.message : 'Failed to load data');
        // Fallback to empty arrays if API fails
        setFeaturedPlaces([]);
        setCountries([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Show error state
  if (error) {
    return (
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
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <section className="relative bg-gradient-to-br from-orange-50 to-red-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <span className="text-orange-600 font-medium">Hit a ground the world</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Discover the<br />
                Best<span className="text-orange-500">❤️</span>Place:<br />
                Welcome!
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                The only way up to the top of the palace is<br />
                always be smart that you think
              </p>
              <div className="flex space-x-4">
                <Link href="/search" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold inline-block">
                  Explore Now
                </Link>
                <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                  <span className="font-medium">Play Demo</span>
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="relative z-10">
                <Link href="/search" className="block w-full h-96 bg-gradient-to-br from-blue-200 to-orange-200 rounded-2xl hover:from-blue-300 hover:to-orange-300 transition-all duration-300 hover:scale-105 group cursor-pointer">
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-20 h-20 bg-orange-500 rounded-full mx-auto mb-4 flex items-center justify-center group-hover:bg-orange-600 transition-colors">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-2">Advanced Search</h3>
                      <p className="text-gray-600">Find places, accommodations, guides & services</p>
                      <div className="mt-4 inline-flex items-center text-orange-600 font-medium group-hover:text-orange-700">
                        <span>Search Everything</span>
                        <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
              <div className="absolute top-4 right-4 w-16 h-16 bg-white rounded-xl shadow-lg flex items-center justify-center">
                <span className="text-2xl">🔍</span>
              </div>
              <div className="absolute top-4 left-4 w-16 h-16 bg-white rounded-xl shadow-lg flex items-center justify-center">
                <span className="text-2xl">🏔️</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 -mt-32 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-600">Accommodation</label>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m2 0v-3.28a1 1 0 011.684-.949l1.316 1.317c.08.08.18.123.29.123s.21-.043.29-.123l1.316-1.317a1 1 0 011.684.95V21m-9 0h4.5" />
                  </svg>
                  <span className="text-gray-700">6,720 Listed Local Ranch</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-600">Check in</label>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-gray-700">24.04.2024</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-600">Check out</label>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-gray-700">28.04.2024</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-600">Guests</label>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 p-3 border rounded-lg flex-1">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="text-gray-700">4 adults</span>
                  </div>
                  <Link href="/search" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold ml-4 inline-block text-center">
                    Search
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section> */}

      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* AI Features Section */}
          <div className="max-w-6xl mx-auto mb-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">🤖 AI-Powered Travel Tools</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Experience the future of travel planning with our advanced AI tools designed to make your Nepal journey unforgettable.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* AI Guide */}
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8 text-white">
                <div className="text-center">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold mb-4">AI Travel Guide</h3>
                  <p className="text-purple-100 mb-6">
                    Get personalized recommendations for places, accommodations, guides, and services tailored just for you!
                  </p>
                  <Link
                    href="/ai-guide"
                    className="inline-flex items-center bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-purple-50 transition-colors"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Try AI Guide
                  </Link>
                </div>
              </div>

              {/* AI Video */}
              <div className="bg-gradient-to-r from-orange-600 to-red-600 rounded-2xl p-8 text-white">
                <div className="text-center">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 002 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold mb-4">AI Video Creator</h3>
                  <p className="text-orange-100 mb-6">
                    Create engaging travel videos about Nepal&apos;s destinations with our AI-powered video generator!
                  </p>
                  <Link
                    href="/ai-video"
                    className="inline-flex items-center bg-white text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 002 2v8a2 2 0 002 2z" />
                    </svg>
                    Create Video
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mb-16">
            <p className="text-orange-500 font-medium mb-2">DISCOVER MORE</p>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Popular Destinations</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explore Nepal&apos;s most loved destinations, from ancient temples to breathtaking mountain views
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {featuredPlaces.slice(3, 11).map((place, index) => {
              const gradients = [
                'from-blue-400 to-blue-600',
                'from-red-400 to-red-600', 
                'from-orange-400 to-orange-600',
                'from-green-400 to-green-600',
                'from-purple-400 to-purple-600',
                'from-pink-400 to-pink-600',
                'from-indigo-400 to-indigo-600',
                'from-teal-400 to-teal-600'
              ];
              
              return (
                <Link key={place.id} href={`/places/${place.slug}`} className="group">
                  <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all group-hover:scale-105">
                    <div className={`h-48 bg-gradient-to-br ${gradients[index % gradients.length]} relative`}>
                      <img 
                        src={place.image_url || place.primary_image?.url || place.images?.[0]?.url} 
                        alt={place.primary_image?.alt_text || place.images?.[0]?.alt_text || place.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Use fallback placeholder image if original fails
                          (e.target as HTMLImageElement).src = `https://picsum.photos/800/600?random=${place.id}`;
                        }}
                      />
                      <div className="absolute inset-0  bg-opacity-20"></div>
                      <div className="absolute top-3 right-3 bg-white rounded-lg px-2 py-1">
                        <div className="flex items-center space-x-1">
                          <span className="text-yellow-400 text-sm">★</span>
                          <span className="text-xs font-medium">{place.average_rating.toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="absolute bottom-3 left-3 text-white">
                        <div className="text-sm font-medium">
                          {place.is_free ? 'Free Entry' : place.entry_fee ? `${place.currency_code} ${place.entry_fee}` : 'Entry Fee Varies'}
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors line-clamp-1">
                        {place.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{place.short_description}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>{place.city_name}</span>
                        </div>
                        <span>{place.total_reviews} reviews</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
            {loading && featuredPlaces.length === 0 && (
              [...Array(8)].map((_, i) => (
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
              ))
            )}
          </div>
          
          {/* Link to Categories */}
          <div className="text-center mt-12">
            <p className="text-gray-600 mb-4">Looking for something specific?</p>
            <Link
              href="/categories"
              className="inline-flex items-center bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012 2v2M7 7h10" />
              </svg>
              Browse by Categories
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-orange-500 font-medium mb-2">TOP SELLING</p>
            <h2 className="text-4xl font-bold text-gray-900">Top Destinations</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredPlaces.slice(0, 3).map((place, index) => {
              const gradients = [
                'from-blue-400 to-blue-600',
                'from-red-400 to-red-600', 
                'from-orange-400 to-orange-600',
                'from-green-400 to-green-600',
                'from-purple-400 to-purple-600',
                'from-pink-400 to-pink-600'
              ];
              
              return (
                <Link key={place.id} href={`/places/${place.slug}`} className="group">
                  <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all group-hover:scale-105">
                    <div className={`h-64 bg-gradient-to-br ${gradients[index]} relative`}>
                      <img 
                        src={getImageUrl(place)} 
                        alt={place.primary_image?.alt_text || place.images?.[0]?.alt_text || place.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Use fallback placeholder image if original fails
                          (e.target as HTMLImageElement).src = `https://picsum.photos/800/600?random=${place.id}`;
                        }}
                      />
                      <div className="absolute inset-0 bg-opacity-20"></div>
                      <div className="absolute bottom-4 left-4 text-white">
                        <div className="text-sm opacity-90">{place.city_name}, {place.country_name}</div>
                        <div className="text-2xl font-bold">
                          {place.is_free ? 'Free' : place.entry_fee ? `${place.currency_code} ${place.entry_fee}` : 'Visit'}
                        </div>
                      </div>
                      <div className="absolute top-4 right-4 bg-white rounded-lg px-2 py-1">
                        <div className="flex items-center space-x-1">
                          <span className="text-yellow-400">★</span>
                          <span className="text-sm font-medium">{place.average_rating.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">{place.name}</h3>
                      <p className="text-gray-600 mb-4 line-clamp-2">{place.short_description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">{place.estimated_duration || 'Full day'}</span>
                        <div className="flex items-center space-x-1">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="text-sm text-gray-600">{place.total_reviews} reviews</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
            {loading && featuredPlaces.length === 0 && (
              [...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse">
                  <div className="h-64 bg-gray-200"></div>
                  <div className="p-6">
                    <div className="h-6 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded mb-4"></div>
                    <div className="flex justify-between">
                      <div className="h-4 bg-gray-200 rounded w-20"></div>
                      <div className="h-4 bg-gray-200 rounded w-16"></div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-orange-500 font-medium mb-2">Easy and Fast</p>
              <h2 className="text-4xl font-bold text-gray-900 mb-8">Book Your Next Trip<br />In 3 Easy Steps</h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Choose Destination</h3>
                    <p className="text-gray-600">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed tempor.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Make Payment</h3>
                    <p className="text-gray-600">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed tempor.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold">3</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Reach Airport on Selected Date</h3>
                    <p className="text-gray-600">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed tempor.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="h-48 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl mb-4 relative">
                  <div className="absolute inset-0  bg-opacity-20 rounded-xl"></div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="text-sm opacity-90">Trip to Greece</div>
                    <div className="text-sm">14-29 June | by Robbin joseph</div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
                    <span className="text-gray-600">24 people going</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                      <span className="text-orange-500 text-sm">❤️</span>
                    </div>
                    <span className="text-gray-600">Trip to home</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-orange-500 font-medium mb-2">TESTIMONIALS</p>
            <h2 className="text-4xl font-bold text-gray-900">What People Say<br />About Us</h2>
          </div>
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg p-8 relative">
              <div className="mb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div>
                    <div className="font-semibold text-gray-900">Mike taylor</div>
                    <div className="text-gray-600 text-sm">Lahore, Pakistan</div>
                  </div>
                </div>
              </div>
              <p className="text-gray-600 leading-relaxed mb-6">
                &quot;On the Windows talking painted pasture yet its express parties use. Sure last upon he same as knew next. Of believed or diverted no.&quot;
              </p>
              <div className="flex items-center space-x-1">
                <span className="text-yellow-400">★</span>
                <span className="text-yellow-400">★</span>
                <span className="text-yellow-400">★</span>
                <span className="text-yellow-400">★</span>
                <span className="text-yellow-400">★</span>
              </div>
              <div className="absolute -right-4 top-8 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <div className="absolute -left-4 top-8 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center items-center space-x-8 opacity-60">
            <div className="text-2xl font-bold text-gray-400">axon</div>
            <div className="text-2xl font-bold text-gray-400">jetstar</div>
            <div className="text-2xl font-bold text-gray-400">Expedia</div>
            <div className="text-2xl font-bold text-gray-400">QANTAS</div>
            <div className="text-2xl font-bold text-gray-400">ALITALIA</div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-orange-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Subscribe to get information, latest news and other<br />
            interesting offers about Guests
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
                Book your trip in minute, get full Control for much longer.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Company</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-600 hover:text-gray-900">About</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Careers</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Mobile</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Contact</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Help/FAQ</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Press</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Affiliates</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">More</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Airlinefees</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Airline</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Low fare tips</a></li>
              </ul>
              <div className="mt-6 flex space-x-4">
                <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                  </svg>
                </div>
                <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-12 pt-8 text-center text-gray-500">
            <p>All rights Reserved ©2025 Ashlya</p>
          </div>
        </div>
      </footer>

      {/* AI Assistant Floating Button */}
      <button
        onClick={() => setShowAIAssistant(true)}
        className="fixed bottom-6 right-6 w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center group z-50 hover:scale-105"
        aria-label="Open AI Travel Assistant"
      >
        <div className="text-lg font-bold mb-1 group-hover:scale-110 transition-transform">
          AI
        </div>
        <div className="text-xs font-medium opacity-90 group-hover:opacity-100 transition-opacity">
          Learn More
        </div>
      </button>

      {/* AI Assistant */}
      {showAIAssistant && (
        <HomepageAssistant
          userName="Traveler"
          featuredPlaces={featuredPlaces}
          categories={[]}
          onClose={() => setShowAIAssistant(false)}
        />
      )}
    </div>
  );
}
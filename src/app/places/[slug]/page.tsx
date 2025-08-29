'use client';

import { useState, useEffect } from 'react';
import { useParams, notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Place, Accommodation, LocalService, GuideService, PlaceVideo } from '../../../lib/types';
import { apiClient } from '../../../lib/api';
import MapComponent from '../../../components/MapComponent';
import MapModal from '../../../components/MapModal';
import BookingModal from '../../../components/BookingModal';
import { PlaceDetailAssistant } from '../../../components/ai/adapters/tourism';
import weatherService, { FormattedWeatherData } from '../../../lib/weather-service';

export default function PlaceDetailsPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [place, setPlace] = useState<Place | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews' | 'photos' | 'videos' | 'weather' | 'events' | 'planning' | 'services'>('overview');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  
  // Services data
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [localServices, setLocalServices] = useState<LocalService[]>([]);
  const [guides, setGuides] = useState<GuideService[]>([]);
  const [servicesLoading, setServicesLoading] = useState(false);

  // Weather data
  const [weatherData, setWeatherData] = useState<FormattedWeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Theme management
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);

  // Check for saved theme preference or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkMode(savedTheme === 'dark' || (!savedTheme && prefersDark));
  }, []);

  // Save theme preference
  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const loadPlace = async () => {
      if (!slug) return;
      
      try {
        setLoading(true);
        const foundPlace = await apiClient.getPlaceBySlug(slug as string);
        
        // The API endpoint should return all related data as per the backend route
        // Including: amenities, images, reviews, weather, upcoming_events, tips
        console.log('Loaded place data:', foundPlace);
        setPlace(foundPlace);
      } catch (error) {
        console.error('Failed to load place:', error);
        notFound();
      } finally {
        setLoading(false);
      }
    };

    loadPlace();
  }, [slug]);

  // Load services data when the services tab is first accessed
  useEffect(() => {
    if (place && activeTab === 'services' && accommodations.length === 0 && localServices.length === 0 && guides.length === 0) {
      loadServicesData();
    }
  }, [place, activeTab]);

  // Load weather data when the weather tab is first accessed
  useEffect(() => {
    if (place && activeTab === 'weather' && !weatherData && !weatherLoading) {
      loadWeatherData();
    }
  }, [place, activeTab]);

  const loadServicesData = async () => {
    if (!place) return;
    
    try {
      setServicesLoading(true);
      
      const [accommodationsResponse, servicesResponse, guidesResponse] = await Promise.all([
        apiClient.getAccommodationsNearPlace(place.id, 50, 10),
        apiClient.getLocalServicesForPlace(place.id, undefined, 10), 
        apiClient.getGuideServicesForPlace(place.id, undefined, 10)
      ]);
      
      setAccommodations(accommodationsResponse.accommodations || []);
      setLocalServices(servicesResponse.services || []);
      setGuides(guidesResponse.guides || []);
    } catch (error) {
      console.error('Failed to load services data:', error);
    } finally {
      setServicesLoading(false);
    }
  };

  const loadWeatherData = async () => {
    if (!place || !place.latitude || !place.longitude) return;
    
    try {
      setWeatherLoading(true);
      setWeatherError(null);
      
      const weather = await weatherService.getWeatherData(place.latitude, place.longitude);
      setWeatherData(weather);
    } catch (error) {
      console.error('Failed to load weather data:', error);
      setWeatherError(error instanceof Error ? error.message : 'Failed to load weather data');
    } finally {
      setWeatherLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-96 bg-gray-200 rounded-2xl mb-8"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-64 bg-gray-200 rounded-xl"></div>
              </div>
              <div className="space-y-6">
                <div className="h-96 bg-gray-200 rounded-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!place) return null;

  // The place data from API should already include these via include_relations=True
  const placeReviews = place.reviews || [];
  const placeEvents = place.upcoming_events || [];
  const placeTips = place.tips || [];
  const placeVideos = place.videos || [];

  // Enhanced category-specific data
  const getCategorySpecificInfo = () => {
    const categoryId = place.category_id;
    const placeName = place.name.toLowerCase();
    
    // Adventure category
    if (categoryId === 4 || placeName.includes('paragliding') || placeName.includes('rafting') || placeName.includes('bungee') || placeName.includes('climbing')) {
      return {
        type: 'adventure',
        equipment: ['Safety gear provided', 'Professional guides', 'Emergency equipment', 'Photo/video service'],
        safetyInfo: ['All equipment certified', 'Insurance included', 'Medical support available', 'Weather dependent'],
        skillLevel: place.difficulty_level,
        physicalRequirements: place.difficulty_level === 'Expert' ? 'Excellent fitness required' : place.difficulty_level === 'Challenging' ? 'Good fitness required' : 'Basic fitness sufficient',
        bestTime: 'September to November, March to May',
        groupSize: '2-12 people',
        cancellation: 'Free cancellation up to 24 hours before'
      };
    }
    
    // Cultural category
    else if (categoryId === 2 || placeName.includes('temple') || placeName.includes('durbar') || placeName.includes('stupa') || placeName.includes('monastery')) {
      return {
        type: 'cultural',
        significance: 'UNESCO World Heritage Site with centuries of history',
        architecture: 'Traditional Newar architecture with intricate wood carvings',
        religiousInfo: 'Active place of worship - respectful behavior required',
        culturalEtiquette: ['Remove shoes before entering temples', 'Dress modestly', 'No leather items in some areas', 'Photography restrictions may apply'],
        historicalPeriod: place.name.includes('Durbar') ? '12th-18th Century' : 'Ancient period',
        festivals: ['Dashain (October)', 'Tihar (November)', 'Buddha Jayanti (May)'],
        guidedTours: 'Available in English, Hindi, Nepali'
      };
    }
    
    // Mountain category
    else if (categoryId === 1 || placeName.includes('trek') || placeName.includes('base camp') || placeName.includes('peak') || place.altitude_meters! > 3000) {
      return {
        type: 'mountain',
        altitude: `${place.altitude_meters}m above sea level`,
        acclimatization: place.altitude_meters! > 4000 ? 'Acclimatization days required' : 'Moderate altitude - normal precautions',
        trekDifficulty: place.difficulty_level,
        fitnessLevel: 'Good cardiovascular fitness essential',
        accommodation: 'Tea houses and camping available',
        permits: 'TIMS card and National Park permits required',
        weather: 'Variable mountain weather - prepare for all conditions',
        packingList: ['Warm clothing layers', 'Trekking boots', 'Rain gear', 'First aid kit']
      };
    }
    
    // Wildlife category
    else if (categoryId === 3 || placeName.includes('park') || placeName.includes('safari') || placeName.includes('wildlife')) {
      return {
        type: 'wildlife',
        wildlifeSpecies: ['Bengal Tigers', 'One-horned Rhinos', 'Asian Elephants', '500+ Bird Species'],
        bestViewingTime: 'Early morning (6-10 AM) and late afternoon (3-6 PM)',
        seasonalInfo: 'October to March: Best visibility, April to June: Hot but good for wildlife',
        activities: ['Jeep Safari', 'Elephant Back Safari', 'Bird Watching', 'Nature Walks'],
        conservation: 'Protected area supporting endangered species conservation',
        guidelines: ['Maintain safe distance from animals', 'No loud noises', 'Follow guide instructions', 'No feeding animals'],
        facilities: 'Visitor center, research station, observation towers'
      };
    }
    
    return { type: 'general' };
  };

  const handleBookService = (service: any, type: 'accommodation' | 'local_service' | 'guide_service') => {
    setSelectedService({
      id: service.id,
      name: service.name,
      type: type,
      price: type === 'accommodation' ? service.price_per_night : 
             type === 'guide_service' ? service.daily_rate : service.base_price,
      currency: service.currency_code || 'NPR',
      description: service.short_description || service.description,
      place_id: place?.id
    });
    setIsBookingModalOpen(true);
  };

  const handleBookPlace = () => {
    if (!place) return;
    
    setSelectedService({
      id: place.id,
      name: place.name,
      type: 'place_entry', // Using place_entry as the proper booking type for place entry
      price: place.entry_fee, // Entry fee - can be made dynamic based on place data
      currency: 'NPR',
      description: `Entry ticket for ${place.name}`,
      place_id: place.id
    });
    setIsBookingModalOpen(true);
  };

  const categoryInfo = getCategorySpecificInfo();

  // Utility function to convert YouTube URLs to embed URLs
  const getYouTubeEmbedUrl = (url: string) => {
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('youtube.com/embed/')) {
      return url; // Already an embed URL
    }
    return url; // Return as is for other video platforms
  };

  // Function to format video duration
  const formatDuration = (seconds: number) => {
    if (!seconds) return 'Unknown';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return minutes > 0 ? `${minutes}:${remainingSeconds.toString().padStart(2, '0')}` : `0:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Function to increment video view count
  const handleVideoView = async (videoId: number) => {
    try {
      await apiClient.incrementVideoView(videoId);
    } catch (error) {
      console.error('Failed to increment video view:', error);
    }
  };

  const allImages = [
    ...(place.images || []),
    {
      id: Date.now(),
      place_id: place.id,
      filename: `${place.slug}-extra-1.jpg`,
      alt_text: `Additional view of ${place.name}`,
      caption: `Beautiful scenery at ${place.name}`,
      image_type: 'Gallery' as const,
      url: `https://picsum.photos/800/600?random=${place.id + 10}`,
      is_primary: false,
      sort_order: 99,
      file_size: 1024000,
      width: 800,
      height: 600,
      original_filename: '',
      created_at: new Date().toISOString()
    },
    {
      id: Date.now() + 1,
      place_id: place.id,
      filename: `${place.slug}-extra-2.jpg`,
      alt_text: `Another view of ${place.name}`,
      caption: `Stunning landscape at ${place.name}`,
      image_type: 'Gallery' as const,
      url: `https://picsum.photos/800/600?random=${place.id + 20}`,
      is_primary: false,
      sort_order: 100,
      file_size: 1024000,
      width: 800,
      height: 600,
      original_filename: '',
      created_at: new Date().toISOString()
    }
  ];

  // Get the primary image with better fallback logic
  const primaryImage = place.image_url ? {
    id: 0,
    place_id: place.id,
    filename: '',
    alt_text: place.name,
    caption: '',
    image_type: 'Main' as const,
    url: place.image_url,
    is_primary: true,
    file_size: 0,
    width: 800,
    height: 600,
    sort_order: 0,
    created_at: ''
  } : place.images?.find(img => img.is_primary) || 
      place.images?.[0] || 
      allImages[0]; // Always fallback to first image from allImages

  return (
    <div className="min-h-screen bg-white">
      <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">N</span>
              </div>
              <span className="text-gray-900 font-bold text-2xl">Travel Tribe</span>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => window.history.back()}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Back</span>
              </button>
              <button 
                onClick={handleBookPlace}
                className="px-4 py-2 bg-orange-500 text-white text-sm rounded hover:bg-orange-600"
              >
                Book Now
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="relative h-96 md:h-[500px] bg-gradient-to-br from-gray-900 to-gray-700">
        <Image
          src={primaryImage.url}
          alt={primaryImage.alt_text || place.name}
          fill
          className="object-cover"
          priority
          onError={(e) => {
            // Fallback to a placeholder image if the primary image fails to load
            e.currentTarget.src = `https://picsum.photos/800/600?random=${place.id}`;
          }}
        />
        <div className="absolute inset-0  bg-opacity-30" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between text-white">
              <div className="mb-4 md:mb-0">
                <h1 className="text-4xl md:text-6xl font-bold mb-4">{place.name}</h1>
                <div className="flex items-center space-x-4 text-lg">
                  <div className="flex items-center space-x-1">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>{place.city_name}, {place.country_name}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-yellow-400">★</span>
                    <span>{place.average_rating.toFixed(1)}</span>
                    <span className="text-gray-300">({place.total_reviews} reviews)</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg px-4 py-2">
                  <div className={`text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>Entry Fee</div>
                  <div className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {place.is_free ? 'Free' : `${place.currency_code} ${place.entry_fee}`}
                  </div>
                </div>
                <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg px-4 py-2">
                  <div className={`text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>Duration</div>
                  <div className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{place.estimated_duration}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'photos', label: 'Photos' },
              { id: 'videos', label: 'Videos' },
              { id: 'planning', label: 'Planning' },
              { id: 'services', label: 'Services & Stay' },
              { id: 'reviews', label: 'Reviews' },
              { id: 'weather', label: 'Weather' },
              { id: 'events', label: 'Events' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-6">About {place.name}</h2>
                  <p className="text-lg text-gray-600 leading-relaxed mb-6">
                    {place.full_description}
                  </p>
                </div>

                {place.amenities && place.amenities.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">Amenities & Features</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {place.amenities.map((amenity, index) => (
                        <div key={index} className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-gray-700">{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Category-Specific Information */}
                {categoryInfo.type === 'adventure' && (
                  <div className="space-y-8">
                    <div className="bg-red-50 rounded-xl p-6">
                      <h3 className="text-2xl font-bold text-gray-900 mb-4">🏔️ Adventure Details</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Equipment & Safety</h4>
                          <ul className="space-y-2">
                            {(categoryInfo as any).equipment.map((item: string, index: number) => (
                              <li key={index} className="flex items-center text-gray-700">
                                <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Requirements</h4>
                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Skill Level:</span>
                              <span className={`font-medium px-2 py-1 rounded text-xs ${
                                place.difficulty_level === 'Easy' ? 'bg-green-100 text-green-800' :
                                place.difficulty_level === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                                place.difficulty_level === 'Challenging' ? 'bg-orange-100 text-orange-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {(categoryInfo as any).skillLevel}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Fitness:</span>
                              <span className="font-medium">{(categoryInfo as any).physicalRequirements}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Group Size:</span>
                              <span className="font-medium">{(categoryInfo as any).groupSize}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {categoryInfo.type === 'cultural' && (
                  <div className="space-y-8">
                    <div className="bg-orange-50 rounded-xl p-6">
                      <h3 className="text-2xl font-bold text-gray-900 mb-4">🏛️ Cultural Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Historical Significance</h4>
                          <p className="text-gray-700 mb-4">{(categoryInfo as any).significance}</p>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Period:</span>
                              <span className="font-medium">{(categoryInfo as any).historicalPeriod}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Architecture:</span>
                              <span className="font-medium">Newar Style</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Visitor Guidelines</h4>
                          <ul className="space-y-2">
                            {(categoryInfo as any).culturalEtiquette.map((rule: string, index: number) => (
                              <li key={index} className="flex items-start text-gray-700">
                                <span className="w-2 h-2 bg-orange-500 rounded-full mr-3 mt-2"></span>
                                {rule}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {categoryInfo.type === 'mountain' && (
                  <div className="space-y-8">
                    <div className="bg-blue-50 rounded-xl p-6">
                      <h3 className="text-2xl font-bold text-gray-900 mb-4">🏔️ Mountain Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Trek Details</h4>
                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Altitude:</span>
                              <span className="font-medium">{(categoryInfo as any).altitude}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Difficulty:</span>
                              <span className="font-medium">{(categoryInfo as any).trekDifficulty}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Permits:</span>
                              <span className="text-sm text-gray-600">Required</span>
                            </div>
                          </div>
                          <p className="text-gray-700 mt-4 text-sm">{(categoryInfo as any).acclimatization}</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Essential Packing</h4>
                          <ul className="space-y-2">
                            {(categoryInfo as any).packingList.map((item: string, index: number) => (
                              <li key={index} className="flex items-center text-gray-700">
                                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {categoryInfo.type === 'wildlife' && (
                  <div className="space-y-8">
                    <div className="bg-green-50 rounded-xl p-6">
                      <h3 className="text-2xl font-bold text-gray-900 mb-4">🦏 Wildlife Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Wildlife Species</h4>
                          <ul className="space-y-2 mb-4">
                            {(categoryInfo as any).wildlifeSpecies.map((species: string, index: number) => (
                              <li key={index} className="flex items-center text-gray-700">
                                <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                                {species}
                              </li>
                            ))}
                          </ul>
                          <div className="bg-white rounded-lg p-3">
                            <h5 className="font-medium text-gray-900 mb-2">Best Viewing Times</h5>
                            <p className="text-sm text-gray-600">{(categoryInfo as any).bestViewingTime}</p>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Safari Guidelines</h4>
                          <ul className="space-y-2">
                            {(categoryInfo as any).guidelines.map((guideline: string, index: number) => (
                              <li key={index} className="flex items-start text-gray-700">
                                <span className="w-2 h-2 bg-green-500 rounded-full mr-3 mt-2"></span>
                                {guideline}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {placeTips.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">Travel Tips</h3>
                    <div className="space-y-4">
                      {placeTips.map((tip) => (
                        <div key={tip.id} className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                              {tip.tip_type}
                            </span>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <span>👍 {tip.helpful_votes}</span>
                              {tip.is_verified && <span className="text-green-600">✓ Verified</span>}
                            </div>
                          </div>
                          {tip.title && <h4 className="font-semibold text-gray-900 mb-2">{tip.title}</h4>}
                          <p className="text-gray-700">{tip.content}</p>
                          {tip.author && <p className="text-sm text-gray-500 mt-2">— {tip.author}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'photos' && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Photo Gallery</h2>
                {allImages.length > 0 && (
                  <div>
                    <div className="mb-6">
                      <div className="aspect-video relative rounded-2xl overflow-hidden">
                        <Image
                          src={allImages[selectedImageIndex]?.url || ''}
                          alt={allImages[selectedImageIndex]?.alt_text || place.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      {allImages[selectedImageIndex]?.caption && (
                        <p className="text-gray-600 mt-2 text-center">{allImages[selectedImageIndex].caption}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                      {allImages.map((image, index) => (
                        <button
                          key={image.id}
                          onClick={() => setSelectedImageIndex(index)}
                          className={`aspect-square relative rounded-lg overflow-hidden border-2 transition-all ${
                            selectedImageIndex === index ? 'border-orange-500 scale-105' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <Image
                            src={image.url}
                            alt={image.alt_text || place.name}
                            fill
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'videos' && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Videos</h2>
                {placeVideos.length > 0 ? (
                  <div className="space-y-8">
                    {/* Featured Video Player */}
                    {placeVideos.length > 0 && (
                      <div>
                        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                          <div className="aspect-video relative">
                            <iframe
                              src={getYouTubeEmbedUrl(placeVideos[selectedVideoIndex]?.video_url || '')}
                              title={placeVideos[selectedVideoIndex]?.video_title || 'Video'}
                              className="w-full h-full border-0"
                              allowFullScreen
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              onLoad={() => handleVideoView(placeVideos[selectedVideoIndex]?.id)}
                            />
                          </div>
                          <div className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">
                                  {placeVideos[selectedVideoIndex]?.video_title}
                                </h3>
                                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                    {placeVideos[selectedVideoIndex]?.video_type}
                                  </span>
                                  {placeVideos[selectedVideoIndex]?.duration_seconds && (
                                    <span className="flex items-center">
                                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                      </svg>
                                      {formatDuration(placeVideos[selectedVideoIndex].duration_seconds)}
                                    </span>
                                  )}
                                  <span className="flex items-center">
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                    {placeVideos[selectedVideoIndex]?.view_count?.toLocaleString() || 0} views
                                  </span>
                                  {placeVideos[selectedVideoIndex]?.is_featured && (
                                    <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                                      ⭐ Featured
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            {placeVideos[selectedVideoIndex]?.description && (
                              <p className="text-gray-700 leading-relaxed">
                                {placeVideos[selectedVideoIndex].description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Video List */}
                    {placeVideos.length > 1 && (
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-4">More Videos</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {placeVideos.map((video: PlaceVideo, index: number) => (
                            <button
                              key={video.id}
                              onClick={() => setSelectedVideoIndex(index)}
                              className={`text-left bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-all duration-200 ${
                                selectedVideoIndex === index ? 'ring-2 ring-orange-500 border-orange-300' : 'hover:border-gray-300'
                              }`}
                            >
                              <div className="aspect-video relative bg-gray-100">
                                {video.thumbnail_url ? (
                                  <Image
                                    src={video.thumbnail_url}
                                    alt={video.video_title}
                                    fill
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-9 4h10a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                )}
                                <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                  <div className="w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
                                    <svg className="w-6 h-6 text-gray-800 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                      <path d="M8 5v14l11-7z"/>
                                    </svg>
                                  </div>
                                </div>
                                {video.duration_seconds && (
                                  <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                                    {formatDuration(video.duration_seconds)}
                                  </div>
                                )}
                                {video.is_featured && (
                                  <div className="absolute top-2 left-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                                    ⭐ Featured
                                  </div>
                                )}
                              </div>
                              <div className="p-4">
                                <h4 className="font-semibold text-gray-900 line-clamp-2 mb-2">
                                  {video.video_title}
                                </h4>
                                <div className="flex items-center justify-between text-xs text-gray-600">
                                  <span className="bg-gray-100 px-2 py-1 rounded">
                                    {video.video_type}
                                  </span>
                                  <span>{video.view_count?.toLocaleString() || 0} views</span>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🎥</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No videos available</h3>
                    <p className="text-gray-600 mb-6">We don't have any videos for this location yet, but check back soon!</p>
                    <div className="flex justify-center space-x-4">
                      <button 
                        onClick={() => window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(place.name + ' Nepal travel')}`)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Search on YouTube
                      </button>
                      <button 
                        onClick={() => alert('Video submission feature coming soon!')}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Suggest a Video
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Reviews & Ratings</h2>
                <div className="bg-gray-50 rounded-xl p-6 mb-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-orange-500 mb-2">{place.average_rating.toFixed(1)}</div>
                      <div className="flex justify-center mb-2">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={`text-2xl ${i < Math.floor(place.average_rating) ? 'text-yellow-400' : 'text-gray-300'}`}>
                            ★
                          </span>
                        ))}
                      </div>
                      <p className="text-gray-600">{place.total_reviews} total reviews</p>
                    </div>
                    <div className="space-y-2">
                      {[5, 4, 3, 2, 1].map((stars) => (
                        <div key={stars} className="flex items-center space-x-3">
                          <span className="text-sm text-gray-600 w-8">{stars}★</span>
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-orange-500 rounded-full h-2"
                              style={{ width: `${Math.random() * 80 + 10}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600 w-10 text-right">{Math.floor(Math.random() * 500)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {placeReviews.map((review) => (
                    <div key={review.id} className="bg-white border border-gray-200 rounded-xl p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-600">
                              {review.user_name?.charAt(0) || 'A'}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{review.user_name}</h4>
                            <div className="flex items-center space-x-2">
                              <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                  <span key={i} className={`text-sm ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                                    ★
                                  </span>
                                ))}
                              </div>
                              <span className="text-sm text-gray-500">
                                {new Date(review.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button className="text-sm text-gray-500 hover:text-gray-700">
                          👍 {review.helpful_votes}
                        </button>
                      </div>
                      {review.title && <h5 className="font-medium text-gray-900 mb-2">{review.title}</h5>}
                      <p className="text-gray-700 leading-relaxed">{review.review_text}</p>
                      {review.visit_date && (
                        <p className="text-sm text-gray-500 mt-3">
                          Visited: {new Date(review.visit_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'weather' && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className={`text-2xl sm:text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Live Weather Forecast
                    </h2>
                          </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className={`flex items-center text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Powered by Open-Meteo
                        </div>
                    <button
                      onClick={() => setIsDarkMode(!isDarkMode)}
                      className={`p-2 rounded-lg transition-colors ${
                        isDarkMode 
                          ? 'bg-gray-700 hover:bg-gray-600 text-yellow-400' 
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                      }`}
                      aria-label="Toggle theme"
                    >
                      {isDarkMode ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                        </svg>
                      )}
                    </button>
                          </div>
                          </div>

                {weatherLoading && (
                  <div className={`text-center py-12 rounded-xl ${weatherService.getCardStyles(isDarkMode)}`}>
                    <div className={`animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4 ${
                      isDarkMode ? 'border-blue-400' : 'border-blue-500'
                    }`}></div>
                    <p className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Loading weather data...</p>
                          </div>
                )}

                {weatherError && (
                  <div className={`text-center py-12 rounded-xl ${weatherService.getCardStyles(isDarkMode)}`}>
                    <div className="text-4xl sm:text-6xl mb-4">⚠️</div>
                    <h3 className={`text-lg sm:text-xl font-semibold mb-2 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>Weather Unavailable</h3>
                    <p className={`mb-4 text-sm sm:text-base ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-600'
                    }`}>{weatherError}</p>
                    <button
                      onClick={loadWeatherData}
                      className={`px-4 py-2 rounded-lg transition-colors text-sm sm:text-base ${
                        isDarkMode 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                          : 'bg-blue-500 hover:bg-blue-600 text-white'
                      }`}
                    >
                      Try Again
                    </button>
                          </div>
                )}

                {weatherData && !weatherLoading && (
                  <div className="space-y-4 sm:space-y-6 lg:space-y-8">
                    {/* Current Weather */}
                    <div className={`bg-gradient-to-br ${weatherService.getWeatherGradient(weatherData.current.category, weatherData.current.isDay, isDarkMode)} rounded-2xl p-4 sm:p-6 lg:p-8 text-white relative overflow-hidden shadow-lg`}>
                      <div className="relative z-10">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                          <div className="flex-1">
                            <h3 className="text-xl sm:text-2xl font-bold mb-2">Current Weather</h3>
                            <p className="opacity-90 text-sm sm:text-base">
                              {new Date(weatherData.current.time).toLocaleString('en', {
                                weekday: 'long',
                                year: 'numeric', 
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                        </div>
                          <div className="text-center lg:text-right">
                            <div className="text-4xl sm:text-5xl lg:text-6xl font-light mb-2">
                              {weatherData.current.temperature}°C
                            </div>
                            <div className="text-lg sm:text-xl opacity-90 flex items-center justify-center lg:justify-end gap-2">
                              <span className="text-2xl">{weatherData.current.icon}</span>
                              {weatherData.current.description}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                          <div className="bg-white bg-opacity-90 rounded-lg p-3 sm:p-4 backdrop-blur-sm hover:bg-opacity-95 transition-all text-gray-800 shadow-lg">
                            <div className="text-xl sm:text-2xl mb-1">💨</div>
                            <div className="text-xs sm:text-sm text-gray-600">Wind Speed</div>
                            <div className="font-semibold text-sm sm:text-base text-gray-900">{weatherData.current.windSpeed} km/h</div>
                            <div className="text-xs text-gray-500">{weatherService.getWindDirection(weatherData.current.windDirection)}</div>
                          </div>
                          
                          <div className="bg-white bg-opacity-90 rounded-lg p-3 sm:p-4 backdrop-blur-sm hover:bg-opacity-95 transition-all text-gray-800 shadow-lg">
                            <div className="text-xl sm:text-2xl mb-1">🧭</div>
                            <div className="text-xs sm:text-sm text-gray-600">Wind Direction</div>
                            <div className="font-semibold text-sm sm:text-base text-gray-900">{weatherData.current.windDirection}°</div>
                            <div className="text-xs text-gray-500">{weatherService.getWindDirection(weatherData.current.windDirection)}</div>
                          </div>

                          <div className="bg-white bg-opacity-90 rounded-lg p-3 sm:p-4 backdrop-blur-sm hover:bg-opacity-95 transition-all text-gray-800 shadow-lg">
                            <div className="text-xl sm:text-2xl mb-1">🏔️</div>
                            <div className="text-xs sm:text-sm text-gray-600">Elevation</div>
                            <div className="font-semibold text-sm sm:text-base text-gray-900">{Math.round(weatherData.location.elevation)}m</div>
                            <div className="text-xs text-gray-500">Above sea level</div>
                          </div>

                          <div className="bg-white bg-opacity-90 rounded-lg p-3 sm:p-4 backdrop-blur-sm hover:bg-opacity-95 transition-all text-gray-800 shadow-lg">
                            <div className="text-xl sm:text-2xl mb-1">{weatherData.current.isDay ? '☀️' : '🌙'}</div>
                            <div className="text-xs sm:text-sm text-gray-600">Time of Day</div>
                            <div className="font-semibold text-sm sm:text-base text-gray-900">{weatherData.current.isDay ? 'Daytime' : 'Nighttime'}</div>
                            <div className="text-xs text-gray-500 truncate">{weatherData.location.timezone}</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Decorative background elements */}
                      <div className="absolute top-4 right-4 opacity-10">
                        <div className="text-8xl sm:text-9xl">{weatherData.current.icon}</div>
                      </div>
                    </div>

                    {/* Hourly Forecast */}
                    <div className={`rounded-2xl shadow-lg border p-4 sm:p-6 ${weatherService.getCardStyles(isDarkMode)}`}>
                      <h3 className={`text-lg sm:text-xl font-semibold mb-4 ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}>24-Hour Forecast</h3>
                      <div className="overflow-x-auto scrollbar-hide">
                        <div className="flex space-x-3 sm:space-x-4 pb-2" style={{ minWidth: 'max-content' }}>
                          {weatherData.hourly.slice(0, 12).map((hour, index) => (
                            <div key={index} className={`flex-shrink-0 text-center p-3 sm:p-4 rounded-lg transition-colors min-w-[80px] ${
                              isDarkMode 
                                ? 'hover:bg-gray-700 border border-gray-600' 
                                : 'hover:bg-gray-50 border border-gray-200'
                            }`}>
                              <div className={`text-xs sm:text-sm mb-2 font-medium ${
                                isDarkMode ? 'text-gray-300' : 'text-gray-600'
                              }`}>{hour.hour}</div>
                              <div className="text-xl sm:text-2xl mb-2">
                                {hour.precipitation > 0 ? '🌧️' : weatherData.current.icon}
                              </div>
                              <div className={`font-semibold mb-1 text-sm sm:text-base ${
                                isDarkMode ? 'text-white' : 'text-gray-900'
                              }`}>{Math.round(hour.temperature)}°</div>
                              {hour.precipitation > 0 && (
                                <div className={`text-xs ${
                                  isDarkMode ? 'text-blue-400' : 'text-blue-600'
                                }`}>{hour.precipitation}mm</div>
                        )}
                      </div>
                    ))}
                  </div>
                      </div>
                    </div>

                    {/* 7-Day Forecast */}
                    <div className={`rounded-2xl shadow-lg border p-4 sm:p-6 ${weatherService.getCardStyles(isDarkMode)}`}>
                      <h3 className={`text-lg sm:text-xl font-semibold mb-4 ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}>7-Day Forecast</h3>
                      <div className="space-y-2 sm:space-y-4">
                        {weatherData.daily.map((day, index) => (
                          <div key={index} className={`flex items-center justify-between p-3 sm:p-4 rounded-lg transition-colors ${
                            isDarkMode 
                              ? 'hover:bg-gray-700 border border-gray-600' 
                              : 'hover:bg-gray-50 border border-gray-200'
                          }`}>
                            <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0">
                              <div className="text-xl sm:text-2xl flex-shrink-0">{day.icon}</div>
                              <div className="min-w-0">
                                <div className={`font-semibold text-sm sm:text-base ${
                                  isDarkMode ? 'text-white' : 'text-gray-900'
                                }`}>
                                  {index === 0 ? 'Today' : day.day}
                                </div>
                                <div className={`text-xs sm:text-sm ${
                                  isDarkMode ? 'text-gray-400' : 'text-gray-600'
                                }`}>
                                  {new Date(day.date).toLocaleDateString('en', { 
                                    month: 'short', 
                                    day: 'numeric' 
                                  })}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-3 sm:space-x-6 flex-shrink-0">
                              <div className="text-right">
                                <div className="flex items-center space-x-2">
                                  <span className={`font-bold text-sm sm:text-base ${
                                    isDarkMode ? 'text-white' : 'text-gray-900'
                                  }`}>{Math.round(day.maxTemp)}°</span>
                                  <span className={`text-sm sm:text-base ${
                                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                                  }`}>{Math.round(day.minTemp)}°</span>
                                </div>
                                <div className={`text-xs hidden sm:block ${
                                  isDarkMode ? 'text-gray-500' : 'text-gray-500'
                                }`}>
                                  High / Low
                                </div>
                              </div>
                              
                              {/* Temperature Bar - Hidden on very small screens */}
                              <div className={`hidden sm:block w-16 lg:w-20 h-2 rounded-full overflow-hidden ${
                                isDarkMode ? 'bg-gray-600' : 'bg-gray-200'
                              }`}>
                                <div 
                                  className="h-full bg-gradient-to-r from-blue-400 to-orange-400 rounded-full transition-all"
                                  style={{ 
                                    width: `${Math.max(20, ((day.maxTemp - Math.min(...weatherData.daily.map(d => d.minTemp))) / 
                                            (Math.max(...weatherData.daily.map(d => d.maxTemp)) - Math.min(...weatherData.daily.map(d => d.minTemp)))) * 100)}%`
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Weather Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      <div className={`rounded-xl p-4 sm:p-6 border ${weatherService.getAccentStyles('blue', isDarkMode)}`}>
                        <h4 className={`font-semibold mb-3 text-sm sm:text-base flex items-center gap-2 ${
                          isDarkMode ? 'text-blue-300' : 'text-blue-900'
                        }`}>
                          <span className="text-lg">🌡️</span> Temperature Insights
                        </h4>
                        <div className="space-y-2 text-xs sm:text-sm">
                          <div className="flex justify-between">
                            <span className={isDarkMode ? 'text-blue-400' : 'text-blue-700'}>Current:</span>
                            <span className="font-medium">{weatherData.current.temperature}°C</span>
                          </div>
                          <div className="flex justify-between">
                            <span className={isDarkMode ? 'text-blue-400' : 'text-blue-700'}>Today's High:</span>
                            <span className="font-medium">{Math.round(weatherData.daily[0].maxTemp)}°C</span>
                          </div>
                          <div className="flex justify-between">
                            <span className={isDarkMode ? 'text-blue-400' : 'text-blue-700'}>Today's Low:</span>
                            <span className="font-medium">{Math.round(weatherData.daily[0].minTemp)}°C</span>
                          </div>
                          <div className="flex justify-between">
                            <span className={isDarkMode ? 'text-blue-400' : 'text-blue-700'}>Range:</span>
                            <span className="font-medium">
                              {Math.round(weatherData.daily[0].maxTemp - weatherData.daily[0].minTemp)}°C
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className={`rounded-xl p-4 sm:p-6 border ${weatherService.getAccentStyles('green', isDarkMode)}`}>
                        <h4 className={`font-semibold mb-3 text-sm sm:text-base flex items-center gap-2 ${
                          isDarkMode ? 'text-green-300' : 'text-green-900'
                        }`}>
                          <span className="text-lg">☔</span> Precipitation
                        </h4>
                        <div className="space-y-2 text-xs sm:text-sm">
                          <div className="flex justify-between">
                            <span className={isDarkMode ? 'text-green-400' : 'text-green-700'}>Next Hour:</span>
                            <span className="font-medium">{weatherData.hourly[1]?.precipitation || 0}mm</span>
                          </div>
                          <div className="flex justify-between">
                            <span className={isDarkMode ? 'text-green-400' : 'text-green-700'}>Next 6 Hours:</span>
                            <span className="font-medium">
                              {Math.round(weatherData.hourly.slice(1, 7).reduce((sum, hour) => sum + hour.precipitation, 0))}mm
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className={isDarkMode ? 'text-green-400' : 'text-green-700'}>Today Total:</span>
                            <span className="font-medium">
                              {Math.round(weatherData.hourly.slice(0, 24).reduce((sum, hour) => sum + hour.precipitation, 0))}mm
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className={isDarkMode ? 'text-green-400' : 'text-green-700'}>Weekly Avg:</span>
                            <span className="font-medium">
                              {Math.round(weatherData.hourly.reduce((sum, hour) => sum + hour.precipitation, 0) / 7)}mm
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Location Info */}
                    <div className={`rounded-xl p-4 sm:p-6 border ${weatherService.getAccentStyles('gray', isDarkMode)}`}>
                      <h4 className={`font-semibold mb-3 text-sm sm:text-base flex items-center gap-2 ${
                        isDarkMode ? 'text-gray-300' : 'text-gray-900'
                      }`}>
                        <span className="text-lg">📍</span> Weather Station Details
                      </h4>
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-xs sm:text-sm">
                        <div className="min-w-0">
                          <span className={`block ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Latitude:</span>
                          <div className="font-medium truncate">{weatherData.location.latitude.toFixed(4)}°</div>
                        </div>
                        <div className="min-w-0">
                          <span className={`block ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Longitude:</span>
                          <div className="font-medium truncate">{weatherData.location.longitude.toFixed(4)}°</div>
                        </div>
                        <div className="min-w-0">
                          <span className={`block ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Elevation:</span>
                          <div className="font-medium">{Math.round(weatherData.location.elevation)}m</div>
                        </div>
                        <div className="min-w-0">
                          <span className={`block ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Timezone:</span>
                          <div className="font-medium truncate text-xs">{weatherData.location.timezone}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {!weatherData && !weatherLoading && !weatherError && place?.latitude && place?.longitude && (
                  <div className={`text-center py-12 rounded-xl ${weatherService.getCardStyles(isDarkMode)}`}>
                    <div className="text-4xl sm:text-6xl mb-4">🌤️</div>
                    <h3 className={`text-lg sm:text-xl font-semibold mb-2 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>Weather Data Available</h3>
                    <p className={`mb-6 text-sm sm:text-base ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-600'
                    }`}>Load real-time weather information for this location.</p>
                    <button
                      onClick={loadWeatherData}
                      className={`px-6 py-3 rounded-lg transition-colors text-sm sm:text-base font-medium ${
                        isDarkMode 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                          : 'bg-blue-500 hover:bg-blue-600 text-white'
                      }`}
                    >
                      Load Weather Forecast
                    </button>
                  </div>
                )}

                {(!place?.latitude || !place?.longitude) && (
                  <div className={`text-center py-12 rounded-xl ${weatherService.getCardStyles(isDarkMode)}`}>
                    <div className="text-4xl sm:text-6xl mb-4">📍</div>
                    <h3 className={`text-lg sm:text-xl font-semibold mb-2 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>Location Required</h3>
                    <p className={`text-sm sm:text-base ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-600'
                    }`}>Weather data is not available because location coordinates are not set for this place.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'planning' && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Trip Planning</h2>
                
                {/* Booking Information */}
                <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Booking & Pricing</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="text-3xl font-bold text-orange-500 mb-2">
                        {place.is_free ? 'Free Entry' : `${place.currency_code} ${place.entry_fee}`}
                      </div>
                      <p className="text-gray-600 mb-4">Per person entry fee</p>
                      
                      {categoryInfo.type === 'adventure' && (
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Cancellation:</span>
                            <span className="text-green-600">{(categoryInfo as any).cancellation}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Insurance:</span>
                            <span className="text-green-600">Included</span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">What's Included</h4>
                      <ul className="space-y-2">
                        {categoryInfo.type === 'adventure' && (
                          <>
                            <li className="flex items-center text-gray-700">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                              Professional guide
                            </li>
                            <li className="flex items-center text-gray-700">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                              Safety equipment
                            </li>
                            <li className="flex items-center text-gray-700">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                              Insurance coverage
                            </li>
                          </>
                        )}
                        {categoryInfo.type === 'cultural' && (
                          <>
                            <li className="flex items-center text-gray-700">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                              Entry permit
                            </li>
                            <li className="flex items-center text-gray-700">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                              Guided tour (optional)
                            </li>
                          </>
                        )}
                        {(categoryInfo.type === 'mountain' || categoryInfo.type === 'wildlife') && (
                          <>
                            <li className="flex items-center text-gray-700">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                              Park entry fee
                            </li>
                            <li className="flex items-center text-gray-700">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                              Guide service
                            </li>
                          </>
                        )}
                      </ul>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex space-x-4">
                    <button 
                      onClick={handleBookPlace}
                      className="flex-1 bg-orange-500 text-white py-3 px-6 rounded-lg hover:bg-orange-600 transition-colors font-semibold"
                    >
                      Book Now
                    </button>
                    <button 
                      onClick={() => alert('Availability check feature coming soon!')}
                      className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Check Availability
                    </button>
                  </div>
                </div>

                {/* Preparation Guidelines */}
                {(categoryInfo.type === 'adventure' || categoryInfo.type === 'mountain') && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Preparation Guidelines</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">What to Bring</h4>
                        <ul className="space-y-2">
                          {categoryInfo.type === 'mountain' && (categoryInfo as any).packingList.map((item: string, index: number) => (
                            <li key={index} className="flex items-center text-gray-700">
                              <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                              {item}
                            </li>
                          ))}
                          {categoryInfo.type === 'adventure' && (
                            <>
                              <li className="flex items-center text-gray-700">
                                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                                Comfortable clothing
                              </li>
                              <li className="flex items-center text-gray-700">
                                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                                Closed-toe shoes
                              </li>
                              <li className="flex items-center text-gray-700">
                                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                                Valid ID
                              </li>
                            </>
                          )}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Health & Fitness</h4>
                        <p className="text-gray-700 mb-3">
                          {categoryInfo.type === 'mountain' ? (categoryInfo as any).fitnessLevel : (categoryInfo as any).physicalRequirements}
                        </p>
                        <div className="bg-white rounded-lg p-3">
                          <h5 className="font-medium text-gray-900 mb-2">Medical Clearance</h5>
                          <p className="text-sm text-gray-600">
                            {place.difficulty_level === 'Expert' ? 'Medical clearance recommended' : 'No special medical requirements'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Transportation */}
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Getting There</h3>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">By Car/Taxi</h4>
                        <p className="text-gray-600 text-sm">Direct access via main roads. Parking available on-site.</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Public Transport</h4>
                        <p className="text-gray-600 text-sm">Local buses and shared taxis available. 15-30 minutes from city center.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'services' && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Local Services & Accommodations</h2>
                
                {servicesLoading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading services...</p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Accommodations Section */}
                    {accommodations.length > 0 && (
                      <div>
                        <div className="flex justify-between items-center mb-6">
                          <h3 className="text-xl font-semibold text-gray-900">🏨 Nearby Accommodations</h3>
                          <Link
                            href="/accommodations"
                            className="text-orange-600 hover:text-orange-500 text-sm font-medium"
                          >
                            View all →
                          </Link>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {accommodations.slice(0, 4).map((accommodation) => (
                            <div key={accommodation.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow duration-200">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <h4 className="font-semibold text-gray-900 mb-1">{accommodation.name}</h4>
                                  <p className="text-sm text-gray-600">{accommodation.accommodation_type}</p>
                                  <div className="flex items-center mt-2">
                                    <div className="flex text-yellow-400">
                                      {'★'.repeat(Math.floor(accommodation.average_rating))}
                                      {'☆'.repeat(5 - Math.floor(accommodation.average_rating))}
                                    </div>
                                    <span className="text-sm text-gray-600 ml-2">
                                      ({accommodation.average_rating.toFixed(1)})
                                    </span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-lg font-bold text-green-600">
                                    {accommodation.currency_code} {accommodation.price_per_night?.toLocaleString()}/night
                                  </p>
                                  <p className="text-xs text-gray-500">{accommodation.price_range}</p>
                                </div>
                              </div>
                              
                              <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                                {accommodation.short_description || accommodation.description}
                              </p>
                              
                              {/* Amenities */}
                              <div className="flex flex-wrap gap-2 mb-4">
                                {accommodation.has_wifi && (
                                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">📶 WiFi</span>
                                )}
                                {accommodation.has_parking && (
                                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">🚗 Parking</span>
                                )}
                                {accommodation.has_restaurant && (
                                  <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">🍽️ Restaurant</span>
                                )}
                              </div>
                              
                              <div className="flex space-x-2">
                                <Link
                                  href={`/accommodations/${accommodation.slug}`}
                                  className="bg-orange-500 text-white py-2 px-4 rounded-lg text-center text-sm font-medium hover:bg-orange-600 transition-colors duration-200"
                                >
                                  View Details
                                </Link>
                                <button 
                                  onClick={() => handleBookService(accommodation, 'accommodation')}
                                  className="bg-green-500 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors duration-200"
                                >
                                  🏨 Book Now
                                </button>
                                <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg text-sm transition-colors duration-200">
                                  💝 Save
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Local Services Section */}
                    {localServices.length > 0 && (
                      <div>
                        <div className="flex justify-between items-center mb-6">
                          <h3 className="text-xl font-semibold text-gray-900">🎯 Local Services</h3>
                          <Link
                            href="/services"
                            className="text-orange-600 hover:text-orange-500 text-sm font-medium"
                          >
                            View all →
                          </Link>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {localServices.slice(0, 4).map((service) => (
                            <div key={service.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow duration-200">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <h4 className="font-semibold text-gray-900 mb-1">{service.name}</h4>
                                  <p className="text-sm text-gray-600">{service.service_type}</p>
                                  <div className="flex items-center mt-2">
                                    <div className="flex text-yellow-400">
                                      {'★'.repeat(Math.floor(service.average_rating))}
                                      {'☆'.repeat(5 - Math.floor(service.average_rating))}
                                    </div>
                                    <span className="text-sm text-gray-600 ml-2">
                                      ({service.average_rating.toFixed(1)})
                                    </span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-lg font-bold text-purple-600">
                                    {service.currency_code} {service.base_price?.toLocaleString()}/{service.pricing_type}
                                  </p>
                                  <p className="text-xs text-gray-500">{service.price_range}</p>
                                </div>
                              </div>
                              
                              <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                                {service.short_description || service.description}
                              </p>
                              
                              {/* Service Features */}
                              <div className="flex flex-wrap gap-2 mb-4">
                                {service.pickup_available && (
                                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">🚐 Pickup</span>
                                )}
                                {service.insurance_covered && (
                                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">🛡️ Insured</span>
                                )}
                                {service.duration_hours && (
                                  <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                                    ⏱️ {service.duration_hours}h
                                  </span>
                                )}
                              </div>
                              
                              <div className="flex space-x-2">
                                <Link
                                  href={`/services/${service.slug}`}
                                  className="bg-purple-500 text-white py-2 px-4 rounded-lg text-center text-sm font-medium hover:bg-purple-600 transition-colors duration-200"
                                >
                                  View Details
                                </Link>
                                <button 
                                  onClick={() => handleBookService(service, 'local_service')}
                                  className="bg-green-500 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors duration-200"
                                >
                                  🎯 Book Now
                                </button>
                                <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg text-sm transition-colors duration-200">
                                  💝 Save
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Guides Section */}
                    {guides.length > 0 && (
                      <div>
                        <div className="flex justify-between items-center mb-6">
                          <h3 className="text-xl font-semibold text-gray-900">🥾 Expert Local Guides</h3>
                          <Link
                            href="/guides"
                            className="text-orange-600 hover:text-orange-500 text-sm font-medium"
                          >
                            View all →
                          </Link>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {guides.slice(0, 4).map((guide) => (
                            <div key={guide.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow duration-200">
                              <div className="flex items-start mb-4">
                                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mr-4">
                                  {guide.photo_url ? (
                                    <img src={guide.photo_url} alt={guide.guide_name} className="w-full h-full rounded-full object-cover" />
                                  ) : (
                                    <span className="text-xl">👤</span>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <h4 className="font-semibold text-gray-900 mb-1">{guide.guide_name}</h4>
                                  <p className="text-sm text-gray-600">{guide.guide_type}</p>
                                  <div className="flex items-center mt-2">
                                    <div className="flex text-yellow-400">
                                      {'★'.repeat(Math.floor(guide.average_rating))}
                                      {'☆'.repeat(5 - Math.floor(guide.average_rating))}
                                    </div>
                                    <span className="text-sm text-gray-600 ml-2">
                                      ({guide.average_rating.toFixed(1)})
                                    </span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-lg font-bold text-blue-600">
                                    {guide.currency_code} {guide.daily_rate?.toLocaleString()}/day
                                  </p>
                                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                    guide.availability_status === 'Available' 
                                      ? 'bg-green-100 text-green-800' 
                                      : 'bg-yellow-100 text-yellow-800'
                                  }`}>
                                    {guide.availability_status}
                                  </span>
                                </div>
                              </div>
                              
                              <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                                {guide.bio}
                              </p>
                              
                              {/* Guide Features */}
                              <div className="flex flex-wrap gap-2 mb-4">
                                {guide.experience_years && (
                                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                    🎓 {guide.experience_years}y exp
                                  </span>
                                )}
                                {guide.first_aid_certified && (
                                  <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">🏥 First Aid</span>
                                )}
                                {guide.insurance_coverage && (
                                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">🛡️ Insured</span>
                                )}
                              </div>
                              
                              <div className="flex space-x-2">
                                <Link
                                  href={`/guides/${guide.slug}`}
                                  className="bg-blue-500 text-white py-2 px-4 rounded-lg text-center text-sm font-medium hover:bg-blue-600 transition-colors duration-200"
                                >
                                  View Profile
                                </Link>
                                <button 
                                  onClick={() => handleBookService(guide, 'guide_service')}
                                  className="bg-green-500 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors duration-200"
                                >
                                  🥾 Book Guide
                                </button>
                                <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg text-sm transition-colors duration-200">
                                  💌 Contact
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Empty State */}
                    {accommodations.length === 0 && localServices.length === 0 && guides.length === 0 && !servicesLoading && (
                      <div className="text-center py-12">
                        <div className="text-6xl mb-4">🎯</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No services found nearby</h3>
                        <p className="text-gray-600 mb-6">We couldn't find any accommodations, services, or guides near this location yet.</p>
                        <div className="flex justify-center space-x-4">
                          <Link
                            href="/accommodations"
                            className="bg-orange-500 text-white py-2 px-6 rounded-lg font-medium hover:bg-orange-600 transition-colors duration-200"
                          >
                            Browse All Accommodations
                          </Link>
                          <Link
                            href="/services"
                            className="bg-purple-500 text-white py-2 px-6 rounded-lg font-medium hover:bg-purple-600 transition-colors duration-200"
                          >
                            Browse All Services
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'events' && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Upcoming Events</h2>
                {placeEvents.length > 0 ? (
                  <div className="space-y-6">
                    {placeEvents.map((event) => (
                      <div key={event.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">{event.name}</h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                              <div className="flex items-center space-x-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <span>{new Date(event.start_date).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>{event.start_time} - {event.end_time}</span>
                              </div>
                              <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                                {event.event_type}
                              </span>
                            </div>
                            <p className="text-gray-700">{event.description}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-orange-500">
                              {event.ticket_price === 0 ? 'Free' : `${event.currency_code} ${event.ticket_price}`}
                            </div>
                            <div className="text-sm text-gray-600">per person</div>
                          </div>
                        </div>
                        {event.contact_info && (
                          <div className="border-t pt-4">
                            <p className="text-sm text-gray-600">Contact: {event.contact_info}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-6xl mb-4">📅</div>
                    <p className="text-gray-600">No upcoming events at this location.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">Location</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        const url = `/navigate?lat=${place.latitude}&lng=${place.longitude}&name=${encodeURIComponent(place.name)}`;
                        window.open(url, '_blank');
                      }}
                      className="px-3 py-1.5 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                    >
                      Go Live
                    </button>
                    <button
                      onClick={() => setIsMapModalOpen(true)}
                      className="px-3 py-1.5 bg-orange-500 text-white text-sm rounded hover:bg-orange-600"
                    >
                      View Map
                    </button>
                  </div>
                </div>
                {place.latitude && place.longitude && (
                  <div 
                    className="cursor-pointer relative group" 
                    onClick={() => setIsMapModalOpen(true)}
                  >
                    <MapComponent
                      latitude={place.latitude}
                      longitude={place.longitude}
                      placeName={place.name}
                      address={place.address}
                      height="300px"
                      className="rounded-lg overflow-hidden transition-all group-hover:shadow-lg"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="bg-white bg-opacity-90 rounded-lg px-4 py-2 text-sm font-medium text-gray-900 shadow-lg">
                        Click to expand map
                      </div>
                    </div>
                  </div>
                )}
                <div className="mt-4 space-y-2">
                  <div className="flex items-start space-x-2">
                    <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-gray-700">{place.address}</span>
                  </div>
                  {place.altitude_meters && (
                    <div className="flex items-center space-x-2">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-6m0 0l5 6m-5-6v18" />
                      </svg>
                      <span className="text-gray-700">{place.altitude_meters}m elevation</span>
                    </div>
                  )}
                  {place.phone && (
                    <div className="flex items-center space-x-2">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <a href={`tel:${place.phone}`} className="text-orange-600 hover:text-orange-700">{place.phone}</a>
                    </div>
                  )}
                  {place.website && (
                    <div className="flex items-center space-x-2">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      <a href={place.website} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:text-orange-700">
                        Visit Website
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Quick Info</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Best Time</span>
                    <span className="font-medium">{place.best_time_to_visit || (categoryInfo.type === 'adventure' ? (categoryInfo as any).bestTime : 'Year round')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Duration</span>
                    <span className="font-medium">{place.estimated_duration}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Difficulty</span>
                    <span className={`font-medium px-2 py-1 rounded-full text-xs ${
                      place.difficulty_level === 'Easy' ? 'bg-green-100 text-green-800' :
                      place.difficulty_level === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                      place.difficulty_level === 'Challenging' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {place.difficulty_level}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Entry Fee</span>
                    <span className="font-medium">
                      {place.is_free ? 'Free' : `${place.currency_code} ${place.entry_fee}`}
                    </span>
                  </div>
                  
                  {/* Category-specific Quick Info */}
                  {categoryInfo.type === 'adventure' && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Group Size</span>
                        <span className="font-medium">{(categoryInfo as any).groupSize}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Insurance</span>
                        <span className="font-medium text-green-600">Included</span>
                      </div>
                    </>
                  )}
                  
                  {categoryInfo.type === 'mountain' && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Altitude</span>
                        <span className="font-medium">{(categoryInfo as any).altitude}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Permits</span>
                        <span className="font-medium text-orange-600">Required</span>
                      </div>
                    </>
                  )}
                  
                  {categoryInfo.type === 'cultural' && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Period</span>
                        <span className="font-medium">{(categoryInfo as any).historicalPeriod}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Guided Tours</span>
                        <span className="font-medium text-blue-600">Available</span>
                      </div>
                    </>
                  )}
                  
                  {categoryInfo.type === 'wildlife' && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Best Viewing</span>
                        <span className="font-medium text-xs">Early Morning</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Conservation</span>
                        <span className="font-medium text-green-600">Protected Area</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-6 text-white">
                <h3 className="text-xl font-semibold mb-4">Ready to Visit?</h3>
                <p className="mb-4 opacity-90">Book your adventure to {place.name} today!</p>
                <button 
                  onClick={handleBookPlace}
                  className="w-full px-4 py-3 bg-white text-orange-600 text-sm rounded hover:bg-gray-50"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {place.latitude && place.longitude && (
        <MapModal
          isOpen={isMapModalOpen}
          onClose={() => setIsMapModalOpen(false)}
          latitude={place.latitude}
          longitude={place.longitude}
          placeName={place.name}
          address={place.address}
        />
      )}

      {selectedService && (
        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={() => {
            setIsBookingModalOpen(false);
            setSelectedService(null);
          }}
          service={selectedService}
        />
      )}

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
      {showAIAssistant && place && (
        <PlaceDetailAssistant
          place={{
            id: place.id,
            name: place.name,
            category_name: place.category_name,
            description: place.full_description,
            location: `${place.city_name}, ${place.country_name}`,
            altitude_meters: place.altitude_meters,
            difficulty_level: place.difficulty_level,
            best_time_to_visit: place.best_time_to_visit,
            estimated_duration: place.estimated_duration,
            entry_fee: place.entry_fee,
            currency_code: place.currency_code
          }}
          onClose={() => setShowAIAssistant(false)}
        />
      )}
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/lib/api';
import { Accommodation } from '@/lib/types';
import AccommodationDetailAssistant from '@/components/ai/adapters/tourism/AccommodationDetailAssistant';
import Header from '@/components/Header';

export default function AccommodationDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [accommodation, setAccommodation] = useState<Accommodation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'amenities' | 'reviews' | 'location'>('overview');
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    if (slug) {
      loadAccommodation();
    }
  }, [slug]);

  const loadAccommodation = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getAccommodationBySlug(slug);
      setAccommodation(data);
    } catch (error) {
      console.error('Failed to load accommodation:', error);
      setError('Accommodation not found');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price?: number, currency = 'NPR') => {
    if (!price) return 'Price on request';
    return `${currency} ${price.toLocaleString()}`;
  };

  const getRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center space-x-1">
        {Array(fullStars).fill(0).map((_, i) => (
          <span key={i} className="text-yellow-400 text-xl">★</span>
        ))}
        {hasHalfStar && <span className="text-yellow-400 text-xl">☆</span>}
        {Array(emptyStars).fill(0).map((_, i) => (
          <span key={i} className="text-gray-300 text-xl">☆</span>
        ))}
        <span className="text-lg text-gray-600 ml-2">({rating.toFixed(1)})</span>
      </div>
    );
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      'Hotel': '🏨',
      'Guesthouse': '🏠',
      'Lodge': '🏔️',
      'Resort': '🏖️',
      'Homestay': '🏡',
      'Hostel': '🏨',
      'Camping': '⛺'
    };
    return icons[type] || '🏠';
  };

  const getVerificationBadge = (status: string) => {
    if (status === 'Verified') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          ✓ Verified
        </span>
      );
    }
    return null;
  };

  const BookingModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Book {accommodation?.name}</h3>
          <button
            onClick={() => setShowBookingModal(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Check-in Date</label>
            <input
              type="date"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Check-out Date</label>
            <input
              type="date"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Number of Guests</label>
            <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500">
              <option>1 Guest</option>
              <option>2 Guests</option>
              <option>3 Guests</option>
              <option>4 Guests</option>
              <option>5+ Guests</option>
            </select>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span>Room rate per night</span>
              <span className="font-semibold">
                {formatPrice(accommodation?.price_per_night, accommodation?.currency_code)}
              </span>
            </div>
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total (2 nights)</span>
              <span className="text-orange-600">
                {formatPrice((accommodation?.price_per_night || 0) * 2, accommodation?.currency_code)}
              </span>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={() => setShowBookingModal(false)}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors duration-200"
            >
              Cancel
            </button>
            <button className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200">
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="h-96 bg-gray-300 animate-pulse"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-8 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-4 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-32 bg-gray-300 rounded animate-pulse"></div>
            </div>
            <div className="h-96 bg-gray-300 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !accommodation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🏨</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Accommodation Not Found</h1>
          <p className="text-gray-600 mb-6">The accommodation you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Link
            href="/accommodations"
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-6 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
          >
            Browse All Accommodations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      {/* Hero Section */}
      <div className="relative h-96 bg-gradient-to-br from-orange-600 to-red-600">
        <div className="absolute inset-0 bg-black bg-opacity-30"></div>
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center mb-4">
              <span className="bg-white bg-opacity-20 text-white px-4 py-2 rounded-full text-lg font-medium mr-4">
                {getTypeIcon(accommodation.accommodation_type)} {accommodation.accommodation_type}
              </span>
              {getVerificationBadge(accommodation.verification_status)}
              {accommodation.is_featured && (
                <span className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm font-bold ml-2">
                  ⭐ Featured
                </span>
              )}
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-2">{accommodation.name}</h1>
            <p className="text-xl opacity-90 mb-4">{accommodation.address}</p>
            
            <div className="flex items-center space-x-6">
              {getRatingStars(accommodation.average_rating)}
              <span className="text-lg">•</span>
              <span className="text-lg">{accommodation.total_reviews} reviews</span>
              <span className="text-lg">•</span>
              <span className="text-lg">{accommodation.total_bookings} bookings</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Details */}
          <div className="lg:col-span-2">
            {/* Navigation Tabs */}
            <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
              {[
                { id: 'overview', label: '📋 Overview' },
                { id: 'amenities', label: '⭐ Amenities' },
                { id: 'reviews', label: '💬 Reviews' },
                { id: 'location', label: '📍 Location' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 py-3 px-4 text-sm font-medium rounded-md transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold mb-3">About this accommodation</h3>
                    <p className="text-gray-700 leading-relaxed">
                      {accommodation.description || accommodation.short_description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {accommodation.total_rooms && (
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl mb-2">🛏️</div>
                        <div className="font-semibold">{accommodation.total_rooms}</div>
                        <div className="text-sm text-gray-600">Rooms</div>
                      </div>
                    )}
                    {accommodation.max_guests && (
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl mb-2">👥</div>
                        <div className="font-semibold">{accommodation.max_guests}</div>
                        <div className="text-sm text-gray-600">Max Guests</div>
                      </div>
                    )}
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl mb-2">⭐</div>
                      <div className="font-semibold">{accommodation.average_rating.toFixed(1)}</div>
                      <div className="text-sm text-gray-600">Rating</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl mb-2">💬</div>
                      <div className="font-semibold">{accommodation.total_reviews}</div>
                      <div className="text-sm text-gray-600">Reviews</div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-3">Contact Information</h3>
                    <div className="space-y-2">
                      {accommodation.phone && (
                        <p className="flex items-center">
                          <span className="text-gray-600 mr-2">📞</span>
                          {accommodation.phone}
                        </p>
                      )}
                      {accommodation.email && (
                        <p className="flex items-center">
                          <span className="text-gray-600 mr-2">✉️</span>
                          {accommodation.email}
                        </p>
                      )}
                      {accommodation.website && (
                        <p className="flex items-center">
                          <span className="text-gray-600 mr-2">🌐</span>
                          <a href={accommodation.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            Visit Website
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'amenities' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Amenities & Facilities</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">Essential Amenities</h4>
                      <div className="space-y-3">
                        {accommodation.has_wifi && (
                          <div className="flex items-center">
                            <span className="text-orange-500 mr-3">✓</span>
                            <span>📶 WiFi Internet</span>
                          </div>
                        )}
                        {accommodation.has_parking && (
                          <div className="flex items-center">
                            <span className="text-orange-500 mr-3">✓</span>
                            <span>🚗 Parking Available</span>
                          </div>
                        )}
                        {accommodation.has_hot_water && (
                          <div className="flex items-center">
                            <span className="text-orange-500 mr-3">✓</span>
                            <span>🚿 Hot Water</span>
                          </div>
                        )}
                        {accommodation.has_generator && (
                          <div className="flex items-center">
                            <span className="text-orange-500 mr-3">✓</span>
                            <span>⚡ Generator Backup</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">Comfort & Services</h4>
                      <div className="space-y-3">
                        {accommodation.has_ac && (
                          <div className="flex items-center">
                            <span className="text-orange-500 mr-3">✓</span>
                            <span>❄️ Air Conditioning</span>
                          </div>
                        )}
                        {accommodation.has_restaurant && (
                          <div className="flex items-center">
                            <span className="text-orange-500 mr-3">✓</span>
                            <span>🍽️ Restaurant</span>
                          </div>
                        )}
                        {accommodation.has_room_service && (
                          <div className="flex items-center">
                            <span className="text-orange-500 mr-3">✓</span>
                            <span>🛎️ Room Service</span>
                          </div>
                        )}
                        {accommodation.has_laundry && (
                          <div className="flex items-center">
                            <span className="text-orange-500 mr-3">✓</span>
                            <span>👕 Laundry Service</span>
                          </div>
                        )}
                        {accommodation.pet_friendly && (
                          <div className="flex items-center">
                            <span className="text-orange-500 mr-3">✓</span>
                            <span>🐕 Pet Friendly</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {accommodation.amenities && accommodation.amenities.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">Additional Amenities</h4>
                      <div className="flex flex-wrap gap-2">
                        {accommodation.amenities.map((amenity, index) => (
                          <span key={index} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">Guest Reviews</h3>
                    <button className="text-blue-600 hover:text-blue-800 font-medium">
                      Write a Review
                    </button>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-lg">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-orange-600 mb-2">
                        {accommodation.average_rating.toFixed(1)}
                      </div>
                      <div className="flex justify-center mb-2">
                        {getRatingStars(accommodation.average_rating)}
                      </div>
                      <p className="text-gray-600">
                        Based on {accommodation.total_reviews} reviews
                      </p>
                    </div>
                  </div>

                  <div className="text-center py-8 text-gray-500">
                    <div className="text-4xl mb-4">💬</div>
                    <p>Reviews are coming soon!</p>
                    <p className="text-sm">Guest reviews will be displayed here once available.</p>
                  </div>
                </div>
              )}

              {activeTab === 'location' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Location & Getting There</h3>
                  
                  <div className="bg-gray-100 h-64 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <div className="text-4xl mb-2">🗺️</div>
                      <p>Interactive Map</p>
                      <p className="text-sm">Map integration coming soon</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Address</h4>
                    <p className="text-gray-700">{accommodation.address}</p>
                  </div>

                  {accommodation.connected_places && accommodation.connected_places.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3">Nearby Attractions</h4>
                      <div className="space-y-2">
                        {accommodation.connected_places.map((place, index) => (
                          <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span>{place.place_name}</span>
                            {place.distance_km && (
                              <span className="text-sm text-gray-600">
                                {place.distance_km.toFixed(1)} km away
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-lg sticky top-8">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-orange-600 mb-2">
                  {formatPrice(accommodation.price_per_night, accommodation.currency_code)}
                  <span className="text-lg text-gray-600 font-normal">/night</span>
                </div>
                <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                  {accommodation.price_range}
                </span>
              </div>

              <button
                onClick={() => setShowBookingModal(true)}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-lg text-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-200 mb-4"
              >
                Book Now
              </button>

              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Free cancellation</span>
                  <span className="text-orange-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Instant confirmation</span>
                  <span className="text-orange-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Best price guarantee</span>
                  <span className="text-orange-600">✓</span>
                </div>
              </div>

              <hr className="my-6" />

              <div className="space-y-3">
                <h4 className="font-semibold">Quick Actions</h4>
                <button className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors duration-200">
                  💝 Save to Favorites
                </button>
                <button className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors duration-200">
                  📞 Contact Property
                </button>
                <button className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors duration-200">
                  📤 Share
                </button>
              </div>

              {accommodation.provider_name && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold mb-2">Property Owner</h4>
                  <p className="text-sm text-gray-600">{accommodation.provider_name}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {accommodation.verification_status === 'Verified' && '✓ Verified Provider'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter Section */}
      <section className="py-20 bg-orange-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Plan Your Perfect Stay<br />
            with Expert Guidance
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
                Your perfect accommodation awaits in the heart of the Himalayas.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Accommodations</h4>
              <ul className="space-y-2">
                <li><Link href="/accommodations" className="text-gray-600 hover:text-gray-900">All Accommodations</Link></li>
                <li><Link href="/guides" className="text-gray-600 hover:text-gray-900">Expert Guides</Link></li>
                <li><Link href="/services" className="text-gray-600 hover:text-gray-900">Local Services</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Help Center</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Contact Us</a></li>
                <li><a href="#" className="text-gray-600 hover:text-gray-900">Booking Support</a></li>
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

      {/* Booking Modal */}
      {showBookingModal && <BookingModal />}

      {/* AI Assistant Floating Button */}
      <button
        onClick={() => setShowAIAssistant(true)}
        className="fixed bottom-6 right-6 w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center group z-50 hover:scale-105"
        aria-label="Open Accommodation Assistant"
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
        <AccommodationDetailAssistant
          accommodation={accommodation}
          onClose={() => setShowAIAssistant(false)}
        />
      )}
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/lib/api';
import { GuideService } from '@/lib/types';
import GuidesAssistant from '@/components/ai/adapters/tourism/GuidesAssistant';
import Header from '@/components/Header';

export default function GuideDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [guide, setGuide] = useState<GuideService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'experience' | 'reviews' | 'availability'>('overview');
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    if (slug) {
      loadGuide();
    }
  }, [slug]);

  const loadGuide = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getGuideServiceBySlug(slug);
      setGuide(data);
    } catch (error) {
      console.error('Failed to load guide:', error);
      setError('Guide not found');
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

  const getGuideTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      'Trekking Guide': '🥾',
      'Cultural Guide': '🏛️',
      'Wildlife Guide': '🦎',
      'Adventure Guide': '⛰️',
      'City Guide': '🏙️',
      'Spiritual Guide': '🕉️',
      'Photography Guide': '📸',
      'Climbing Guide': '🧗',
      'Mountain Guide': '🏔️'
    };
    return icons[type] || '🎯';
  };

  const getAvailabilityBadge = (status: string) => {
    const badges: Record<string, { bg: string; text: string; emoji: string }> = {
      'Available': { bg: 'bg-green-100 text-green-800', text: 'Available', emoji: '✅' },
      'Busy': { bg: 'bg-yellow-100 text-yellow-800', text: 'Busy', emoji: '⏳' },
      'Unavailable': { bg: 'bg-red-100 text-red-800', text: 'Unavailable', emoji: '❌' }
    };
    const badge = badges[status] || badges['Available'];
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${badge.bg}`}>
        {badge.emoji} {badge.text}
      </span>
    );
  };

  const getVerificationBadge = (status: string) => {
    if (status === 'Verified') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          ✓ Verified Guide
        </span>
      );
    }
    return null;
  };

  const BookingModal = () => (
    <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Book {guide?.guide_name}</h3>
          <button
            onClick={() => setShowBookingModal(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Trip Start Date</label>
            <input
              type="date"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Trip Duration</label>
            <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500">
              <option>1 Day</option>
              <option>2-3 Days</option>
              <option>4-7 Days</option>
              <option>1-2 Weeks</option>
              <option>3+ Weeks</option>
              <option>Custom Duration</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Group Size</label>
            <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500">
              <option>Solo Traveler</option>
              <option>2-4 People</option>
              <option>5-8 People</option>
              <option>9-15 People</option>
              <option>Large Group (15+)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Trip Type</label>
            <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500">
              <option>Trekking</option>
              <option>Cultural Tour</option>
              <option>Wildlife Safari</option>
              <option>Adventure Activity</option>
              <option>City Exploration</option>
              <option>Custom Trip</option>
            </select>
          </div>

          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span>Daily rate</span>
              <span className="font-semibold">
                {formatPrice(guide?.daily_rate, guide?.currency_code)}
              </span>
            </div>
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Estimated Total (3 days)</span>
              <span className="text-orange-600">
                {formatPrice((guide?.daily_rate || 0) * 3, guide?.currency_code)}
              </span>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              *Final price may vary based on trip details and duration
            </p>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={() => setShowBookingModal(false)}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors duration-200"
            >
              Cancel
            </button>
            <button className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200">
              Request Booking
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

  if (error || !guide) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🥾</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Guide Not Found</h1>
          <p className="text-gray-600 mb-6">The guide you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Link
            href="/guides"
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-6 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
          >
            Browse All Guides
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
        {guide.photo_url && (
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${guide.photo_url})` }}
          >
            <div className="absolute inset-0  bg-opacity-50"></div>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center mb-4 flex-wrap gap-2">
              <span className="bg-white bg-opacity-20 text-black px-4 py-2 rounded-full text-lg font-medium">
                {getGuideTypeIcon(guide.guide_type)} {guide.guide_type}
              </span>
              {getVerificationBadge(guide.verification_status)}
              {getAvailabilityBadge(guide.availability_status)}
              {guide.is_featured && (
                <span className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm font-bold">
                  ⭐ Featured Guide
                </span>
              )}
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-2">{guide.guide_name}</h1>
            <p className="text-xl opacity-90 mb-4">
              {guide.bio && guide.bio.length > 100 ? `${guide.bio.substring(0, 100)}...` : guide.bio}
            </p>
            
            <div className="flex items-center space-x-6 flex-wrap">
              {getRatingStars(guide.average_rating)}
              <span className="text-lg">•</span>
              <span className="text-lg">{guide.total_reviews} reviews</span>
              <span className="text-lg">•</span>
              <span className="text-lg">{guide.total_trips} trips completed</span>
              {guide.experience_years && (
                <>
                  <span className="text-lg">•</span>
                  <span className="text-lg">{guide.experience_years} years experience</span>
                </>
              )}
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
                { id: 'experience', label: '🎯 Experience' },
                { id: 'reviews', label: '💬 Reviews' },
                { id: 'availability', label: '📅 Availability' }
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
                    <h3 className="text-xl font-bold mb-3">About {guide.guide_name}</h3>
                    <p className="text-gray-700 leading-relaxed">
                      {guide.bio}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {guide.experience_years && (
                      <div className="text-center p-4 bg-orange-50 rounded-lg">
                        <div className="text-2xl mb-2">🎓</div>
                        <div className="font-semibold">{guide.experience_years}</div>
                        <div className="text-sm text-gray-600">Years Exp.</div>
                      </div>
                    )}
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl mb-2">🎒</div>
                      <div className="font-semibold">{guide.total_trips}</div>
                      <div className="text-sm text-gray-600">Trips</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl mb-2">⭐</div>
                      <div className="font-semibold">{guide.average_rating.toFixed(1)}</div>
                      <div className="text-sm text-gray-600">Rating</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl mb-2">👥</div>
                      <div className="font-semibold">{guide.max_group_size || 'Flexible'}</div>
                      <div className="text-sm text-gray-600">Max Group</div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-3">Guide Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        {guide.base_location && (
                          <p className="flex items-center">
                            <span className="text-gray-600 mr-2">📍</span>
                            <span className="font-medium">Base Location:</span>
                            <span className="ml-2">{guide.base_location}</span>
                          </p>
                        )}
                        {guide.age && (
                          <p className="flex items-center">
                            <span className="text-gray-600 mr-2">👤</span>
                            <span className="font-medium">Age:</span>
                            <span className="ml-2">{guide.age} years</span>
                          </p>
                        )}
                        {guide.gender && (
                          <p className="flex items-center">
                            <span className="text-gray-600 mr-2">👥</span>
                            <span className="font-medium">Gender:</span>
                            <span className="ml-2">{guide.gender}</span>
                          </p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <p className="flex items-center">
                          <span className="text-gray-600 mr-2">🏆</span>
                          <span className="font-medium">Success Rate:</span>
                          <span className="ml-2 text-orange-600 font-semibold">{guide.success_rate.toFixed(1)}%</span>
                        </p>

                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'experience' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Experience & Specializations</h3>
                  
                  {guide.specializations && Array.isArray(guide.specializations) && guide.specializations.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">Specializations</h4>
                      <div className="flex flex-wrap gap-2">
                        {guide.specializations.map((spec, index) => (
                          <span key={index} className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm">
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {guide.languages && Array.isArray(guide.languages) && guide.languages.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">Languages Spoken</h4>
                      <div className="flex flex-wrap gap-2">
                        {guide.languages.map((lang, index) => (
                          <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                            🗣️ {typeof lang === 'string' ? lang : `${lang.language} (${lang.proficiency})`}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {guide.certifications && Array.isArray(guide.certifications) && guide.certifications.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">Certifications</h4>
                      <div className="space-y-2">
                        {guide.certifications.map((cert, index) => (
                          <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                            <span className="text-green-500 mr-3">🏆</span>
                            <span>{cert}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {guide.equipment_provided && Array.isArray(guide.equipment_provided) && guide.equipment_provided.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">Equipment Provided</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {guide.equipment_provided.map((equipment, index) => (
                          <div key={index} className="flex items-center">
                            <span className="text-green-500 mr-3">✓</span>
                            <span>⚙️ {equipment}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-amber-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2 text-amber-800">Experience Highlights</h4>
                    <ul className="space-y-1 text-sm text-amber-700">
                      <li>• {guide.total_trips} successful trips completed</li>
                      <li>• {guide.experience_years}+ years of professional guiding experience</li>
                      <li>• {guide.success_rate.toFixed(1)}% success rate</li>
                      <li>• Specialized in {guide.guide_type.toLowerCase()}</li>
                      {guide.max_group_size && <li>• Can handle groups up to {guide.max_group_size} people</li>}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">Client Reviews</h3>
                    <button className="text-orange-600 hover:text-orange-800 font-medium">
                      Write a Review
                    </button>
                  </div>

                  <div className="bg-orange-50 p-6 rounded-lg">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-orange-600 mb-2">
                        {guide.average_rating.toFixed(1)}
                      </div>
                      <div className="flex justify-center mb-2">
                        {getRatingStars(guide.average_rating)}
                      </div>
                      <p className="text-gray-600">
                        Based on {guide.total_reviews} reviews
                      </p>
                    </div>
                  </div>

                  <div className="text-center py-8 text-gray-500">
                    <div className="text-4xl mb-4">💬</div>
                    <p>Reviews are coming soon!</p>
                    <p className="text-sm">Client reviews will be displayed here once available.</p>
                  </div>
                </div>
              )}

              {activeTab === 'availability' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Availability & Booking</h3>
                  
                  <div className="bg-gray-100 h-64 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <div className="text-4xl mb-2">📅</div>
                      <p>Availability Calendar</p>
                      <p className="text-sm">Calendar integration coming soon</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Current Status</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span>Availability:</span>
                          {getAvailabilityBadge(guide.availability_status)}
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Response Time:</span>
                          <span className="text-gray-600">Usually within 24 hours</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Advance Booking:</span>
                          <span className="text-gray-600">Recommended 7-14 days</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-3">Booking Information</h4>
                      <div className="space-y-2 text-sm text-gray-600">
                        <p>• Free consultation before booking</p>
                        <p>• Flexible cancellation policy</p>
                        <p>• Custom itinerary planning</p>
                        <p>• Equipment and gear assistance</p>
                        <p>• Emergency support included</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-lg sticky top-8">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-orange-600 mb-2">
                  {formatPrice(guide.daily_rate, guide.currency_code)}
                  <span className="text-lg text-gray-600 font-normal">/day</span>
                </div>
                <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm">
                  Professional Guide
                </span>
              </div>

              {guide.photo_url && (
                <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden border-4 border-orange-100">
                  <img 
                    src={guide.photo_url} 
                    alt={guide.guide_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <button
                onClick={() => setShowBookingModal(true)}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-lg text-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-200 mb-4"
              >
                Book This Guide
              </button>

              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Free consultation</span>
                  <span className="text-orange-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Instant communication</span>
                  <span className="text-orange-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Flexible planning</span>
                  <span className="text-orange-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Emergency support</span>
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
                  💬 Message Guide
                </button>
                <button className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors duration-200">
                  📤 Share Profile
                </button>
              </div>

              {guide.provider_name && (
                <div className="mt-6 p-4 bg-orange-50 rounded-lg">
                  <h4 className="font-semibold mb-2">Guide Agency</h4>
                  <p className="text-sm text-gray-600">{guide.provider_name}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {guide.verification_status === 'Verified' && '✓ Verified Agency'}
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
            Connect with Expert Guides<br />
            for Your Next Adventure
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
                Expert local guides for unforgettable adventures in Nepal.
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

      {/* Booking Modal */}
      {showBookingModal && <BookingModal />}

      {/* AI Assistant Floating Button */}
      <button
        onClick={() => setShowAIAssistant(true)}
        className="fixed bottom-6 right-6 w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center group z-50 hover:scale-105"
        aria-label="Open Guide Assistant"
      >
        <div className="text-lg font-bold mb-1 group-hover:scale-110 transition-transform">
          AI
        </div>
        <div className="text-xs font-medium opacity-90 group-hover:opacity-100 transition-opacity">
          Learn More
        </div>
      </button>

      {/* AI Assistant */}
      {showAIAssistant && guide && (
        <GuidesAssistant
          guides={[guide]} // Pass the current guide as an array
          filters={{
            guide_type: guide.guide_type,
            base_location: guide.base_location,
            min_rating: Math.floor(guide.average_rating),
            specialization: guide.specializations?.[0],
            experience_level: (guide.experience_years ?? 0) >= 10 ? 'expert' : (guide.experience_years ?? 0) >= 5 ? 'experienced' : 'intermediate',
            availability_status: guide.availability_status
          }}
          location={guide.base_location || "Nepal"}
          onClose={() => setShowAIAssistant(false)}
        />
      )}
    </div>
  );
}

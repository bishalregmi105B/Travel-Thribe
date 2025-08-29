'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/lib/api';
import { LocalService } from '@/lib/types';
import ServicesAssistant from '@/components/ai/adapters/tourism/ServicesAssistant';
import Header from '@/components/Header';

export default function ServiceDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [service, setService] = useState<LocalService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'details' | 'reviews' | 'booking'>('overview');
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    if (slug) {
      loadService();
    }
  }, [slug]);

  const loadService = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getLocalServiceBySlug(slug);
      setService(data);
    } catch (error) {
      console.error('Failed to load service:', error);
      setError('Service not found');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price?: number, currency = 'NPR', pricingType = 'fixed') => {
    if (!price) return 'Price on request';
    const priceText = `${currency} ${price.toLocaleString()}`;
    
    switch (pricingType) {
      case 'per_hour':
        return `${priceText}/hour`;
      case 'per_day':
        return `${priceText}/day`;
      case 'per_person':
        return `${priceText}/person`;
      case 'per_group':
        return `${priceText}/group`;
      default:
        return priceText;
    }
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

  const getServiceTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      'Tour Package': '🎒',
      'Transportation': '🚐',
      'Equipment Rental': '⚙️',
      'Food Service': '🍽️',
      'Shopping': '🛍️',
      'Photography': '📸',
      'Cultural Experience': '🏛️',
      'Adventure Activity': '⛰️',
      'Wellness': '🧘',
      'Educational': '📚'
    };
    return icons[type] || '🎯';
  };

  const getAvailabilityBadge = (status: string) => {
    const badges: Record<string, { bg: string; text: string; emoji: string }> = {
      'Available': { bg: 'bg-green-100 text-green-800', text: 'Available', emoji: '✅' },
      'Limited': { bg: 'bg-yellow-100 text-yellow-800', text: 'Limited', emoji: '⏳' },
      'Booked': { bg: 'bg-red-100 text-red-800', text: 'Fully Booked', emoji: '❌' }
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
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
          ✓ Verified Service
        </span>
      );
    }
    return null;
  };

  const getDurationText = (hours: number) => {
    if (hours < 1) return `${Math.round(hours * 60)} minutes`;
    if (hours < 24) return `${hours} hours`;
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days} days`;
  };

  const BookingModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Book {service?.name}</h3>
          <button
            onClick={() => setShowBookingModal(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Service Date</label>
            <input
              type="date"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Service Time</label>
            <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500">
              <option>Morning (8:00 AM - 12:00 PM)</option>
              <option>Afternoon (12:00 PM - 5:00 PM)</option>
              <option>Evening (5:00 PM - 8:00 PM)</option>
              <option>Full Day</option>
              <option>Custom Time</option>
            </select>
          </div>

          {service?.max_capacity && (
            <div>
              <label className="block text-sm font-medium mb-2">Number of People</label>
              <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500">
                {Array.from({ length: Math.min(service.max_capacity, 10) }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1} {i === 0 ? 'Person' : 'People'}
                  </option>
                ))}
                {service.max_capacity > 10 && (
                  <option value="custom">Custom Group Size</option>
                )}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Special Requirements</label>
            <textarea
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              rows={3}
              placeholder="Any special requirements or notes..."
            />
          </div>

          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span>Service fee</span>
              <span className="font-semibold">
                {formatPrice(service?.base_price, service?.currency_code, service?.pricing_type)}
              </span>
            </div>
            {service?.pricing_type === 'Per Person' && (
              <div className="flex justify-between items-center text-sm text-gray-600 mb-2">
                <span>× 2 people</span>
                <span>{formatPrice((service?.base_price || 0) * 2, service?.currency_code)}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total</span>
              <span className="text-orange-600">
                {service?.pricing_type === 'Per Person' 
                  ? formatPrice((service?.base_price || 0) * 2, service?.currency_code)
                  : formatPrice(service?.base_price, service?.currency_code)
                }
              </span>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              *Final price may vary based on requirements and add-ons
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

  if (error || !service) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🎯</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Service Not Found</h1>
          <p className="text-gray-600 mb-6">The service you're looking for doesn't exist or has been removed.</p>
          <Link
            href="/services"
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-6 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
          >
            Browse All Services
          </Link>
        </div>
      </div>
    );
  }

  // Get gradient background based on service type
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
    <div className="min-h-screen bg-gray-50">
      <Header />
      {/* Hero Section */}
      <div className={`relative h-96 bg-gradient-to-br from-orange-600 to-red-600`}>
        <div className="absolute inset-0 bg-black bg-opacity-30"></div>
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center mb-4 flex-wrap gap-2">
              <span className="bg-white bg-opacity-20 text-white px-4 py-2 rounded-full text-lg font-medium">
                {getServiceTypeIcon(service.service_type)} {service.service_type}
              </span>
              {getVerificationBadge(service.verification_status)}
              {service.availability_status && getAvailabilityBadge(service.availability_status)}
              {service.is_featured && (
                <span className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm font-bold">
                  ⭐ Featured Service
                </span>
              )}
              {service.pickup_available && (
                <span className="bg-green-400 text-green-900 px-3 py-1 rounded-full text-sm font-bold">
                  🚐 Pickup Available
                </span>
              )}
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-2">{service.name}</h1>
            <p className="text-xl opacity-90 mb-4">
              {service.short_description || (service.description && service.description.length > 100 
                ? `${service.description.substring(0, 100)}...` 
                : service.description)}
            </p>
            
            <div className="flex items-center space-x-6 flex-wrap">
              {getRatingStars(service.average_rating)}
              <span className="text-lg">•</span>
              <span className="text-lg">{service.total_reviews} reviews</span>
              <span className="text-lg">•</span>
              <span className="text-lg">{service.total_bookings} bookings</span>
              {service.duration_hours && (
                <>
                  <span className="text-lg">•</span>
                  <span className="text-lg">{getDurationText(service.duration_hours)}</span>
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
                { id: 'details', label: '🔍 Details' },
                { id: 'reviews', label: '💬 Reviews' },
                { id: 'booking', label: '📅 Booking Info' }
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
                    <h3 className="text-xl font-bold mb-3">About this service</h3>
                    <p className="text-gray-700 leading-relaxed">
                      {service.description || service.short_description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {service.duration_hours && (
                      <div className="text-center p-4 bg-orange-50 rounded-lg">
                        <div className="text-2xl mb-2">⏱️</div>
                        <div className="font-semibold">{getDurationText(service.duration_hours)}</div>
                        <div className="text-sm text-gray-600">Duration</div>
                      </div>
                    )}
                    {service.max_capacity && (
                      <div className="text-center p-4 bg-orange-50 rounded-lg">
                        <div className="text-2xl mb-2">👥</div>
                        <div className="font-semibold">{service.max_capacity}</div>
                        <div className="text-sm text-gray-600">Max Capacity</div>
                      </div>
                    )}
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl mb-2">⭐</div>
                      <div className="font-semibold">{service.average_rating.toFixed(1)}</div>
                      <div className="text-sm text-gray-600">Rating</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl mb-2">📦</div>
                      <div className="font-semibold">{service.total_bookings}</div>
                      <div className="text-sm text-gray-600">Bookings</div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-3">Service Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        {service.category && (
                          <p className="flex items-center">
                            <span className="text-gray-600 mr-2">🏷️</span>
                            <span className="font-medium">Category:</span>
                            <span className="ml-2">{service.category}</span>
                          </p>
                        )}
                        {(service.location || (service.service_area && service.service_area.length > 0)) && (
                          <p className="flex items-center">
                            <span className="text-gray-600 mr-2">📍</span>
                            <span className="font-medium">Service Area:</span>
                            <span className="ml-2">
                              {service.location || (Array.isArray(service.service_area) ? service.service_area.join(', ') : service.service_area)}
                            </span>
                          </p>
                        )}
                        {service.equipment_type && (
                          <p className="flex items-center">
                            <span className="text-gray-600 mr-2">⚙️</span>
                            <span className="font-medium">Equipment:</span>
                            <span className="ml-2">{service.equipment_type}</span>
                          </p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <p className="flex items-center">
                          <span className="text-gray-600 mr-2">🛡️</span>
                          <span className="font-medium">Insurance:</span>
                          <span className="ml-2">
                            {service.insurance_covered ? (
                              <span className="text-green-600">✓ Covered</span>
                            ) : (
                              <span className="text-gray-500">Not covered</span>
                            )}
                          </span>
                        </p>
                        <p className="flex items-center">
                          <span className="text-gray-600 mr-2">🚐</span>
                          <span className="font-medium">Pickup:</span>
                          <span className="ml-2">
                            {service.pickup_available ? (
                              <span className="text-green-600">✓ Available</span>
                            ) : (
                              <span className="text-gray-500">Not available</span>
                            )}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'details' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Service Details</h3>
                  
                  {service.features && Array.isArray(service.features) && service.features.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">Features & Highlights</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {service.features.map((feature, index) => (
                          <div key={index} className="flex items-center">
                            <span className="text-green-500 mr-3">✓</span>
                            <span>✨ {feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {service.requirements && Array.isArray(service.requirements) && service.requirements.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">Requirements</h4>
                      <div className="space-y-2">
                        {service.requirements.map((req, index) => (
                          <div key={index} className="flex items-start p-3 bg-amber-50 rounded-lg">
                            <span className="text-amber-500 mr-3 mt-0.5">⚠️</span>
                            <span className="text-amber-800">{req}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {service.inclusions && Array.isArray(service.inclusions) && service.inclusions.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">What's Included</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {service.inclusions.map((inclusion, index) => (
                          <div key={index} className="flex items-center">
                            <span className="text-green-500 mr-3">✓</span>
                            <span>📦 {inclusion}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {service.exclusions && Array.isArray(service.exclusions) && service.exclusions.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-800">What's Not Included</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {service.exclusions.map((exclusion, index) => (
                          <div key={index} className="flex items-center">
                            <span className="text-red-500 mr-3">✗</span>
                            <span className="text-gray-600">⛔ {exclusion}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-orange-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2 text-orange-800">Service Highlights</h4>
                    <ul className="space-y-1 text-sm text-orange-700">
                      <li>• {service.total_bookings} successful bookings completed</li>
                      <li>• {service.average_rating.toFixed(1)}/5 average rating from customers</li>
                      <li>• Specialized {service.service_type.toLowerCase()}</li>
                      {service.duration_hours && <li>• {getDurationText(service.duration_hours)} experience duration</li>}
                      {service.insurance_covered && <li>• Full insurance coverage included</li>}
                      {service.pickup_available && <li>• Convenient pickup service available</li>}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">Customer Reviews</h3>
                    <button className="text-orange-600 hover:text-orange-800 font-medium">
                      Write a Review
                    </button>
                  </div>

                  <div className="bg-orange-50 p-6 rounded-lg">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-orange-600 mb-2">
                        {service.average_rating.toFixed(1)}
                      </div>
                      <div className="flex justify-center mb-2">
                        {getRatingStars(service.average_rating)}
                      </div>
                      <p className="text-gray-600">
                        Based on {service.total_reviews} reviews
                      </p>
                    </div>
                  </div>

                  <div className="text-center py-8 text-gray-500">
                    <div className="text-4xl mb-4">💬</div>
                    <p>Reviews are coming soon!</p>
                    <p className="text-sm">Customer reviews will be displayed here once available.</p>
                  </div>
                </div>
              )}

              {activeTab === 'booking' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Booking Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Availability</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span>Current Status:</span>
                          {service.availability_status ? getAvailabilityBadge(service.availability_status) : (
                            <span className="text-gray-500">Status not available</span>
                          )}
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Response Time:</span>
                          <span className="text-gray-600">Usually within 12 hours</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Advance Booking:</span>
                          <span className="text-gray-600">Recommended 2-7 days</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-3">Pricing Details</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span>Base Price:</span>
                          <span className="font-semibold">
                            {formatPrice(service.base_price, service.currency_code, service.pricing_type)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Price Range:</span>
                          <span className="text-gray-600">{service.price_range}</span>
                        </div>
                        {service.currency_code && (
                          <div className="flex justify-between items-center">
                            <span>Currency:</span>
                            <span className="text-gray-600">{service.currency_code}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-100 h-64 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <div className="text-4xl mb-2">📅</div>
                      <p>Availability Calendar</p>
                      <p className="text-sm">Calendar integration coming soon</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-3">Booking Policies</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>• Free consultation and planning assistance</p>
                      <p>• Flexible modification policy up to 48 hours before service</p>
                      <p>• Cancellation allowed up to 24 hours in advance</p>
                      <p>• Weather-dependent services include alternative options</p>
                      <p>• Group discounts available for 5+ people</p>
                      <p>• Emergency support and customer service included</p>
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
                  {formatPrice(service.base_price, service.currency_code, service.pricing_type)}
                </div>
                <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm">
                  {service.price_range}
                </span>
              </div>

              <button
                onClick={() => setShowBookingModal(true)}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-lg text-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-200 mb-4"
              >
                Book This Service
              </button>

              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Free consultation</span>
                  <span className="text-orange-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Instant confirmation</span>
                  <span className="text-orange-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Flexible cancellation</span>
                  <span className="text-orange-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Customer support</span>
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
                  💬 Contact Provider
                </button>
                <button className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors duration-200">
                  📤 Share Service
                </button>
              </div>

              {service.provider_name && (
                <div className="mt-6 p-4 bg-orange-50 rounded-lg">
                  <h4 className="font-semibold mb-2">Service Provider</h4>
                  <p className="text-sm text-gray-600">{service.provider_name}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {service.verification_status === 'Verified' && '✓ Verified Provider'}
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
            Discover Amazing Local Services<br />
            and Exclusive Deals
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
                Discover amazing local services and unique experiences across Nepal.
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

      {/* Booking Modal */}
      {showBookingModal && <BookingModal />}

      {/* AI Assistant Floating Button */}
      <button
        onClick={() => setShowAIAssistant(true)}
        className="fixed bottom-6 right-6 w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center group z-50 hover:scale-105"
        aria-label="Open Service Assistant"
      >
        <div className="text-lg font-bold mb-1 group-hover:scale-110 transition-transform">
          AI
        </div>
        <div className="text-xs font-medium opacity-90 group-hover:opacity-100 transition-opacity">
          Learn More
        </div>
      </button>

      {/* AI Assistant */}
      {showAIAssistant && service && (
        <ServicesAssistant
          services={[service]} // Pass the current service as an array
          filters={{
            service_type: service.service_type,
            location: service.location || (Array.isArray(service.service_area) ? service.service_area[0] : service.service_area),
            price_range: service.price_range,
            category: service.category
          }}
          location={service.location || (Array.isArray(service.service_area) ? service.service_area[0] : service.service_area) || "Nepal"}
          onClose={() => setShowAIAssistant(false)}
        />
      )}
    </div>
  );
}

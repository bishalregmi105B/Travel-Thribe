'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: {
    id: number;
    name: string;
    type: 'accommodation' | 'local_service' | 'guide_service' | 'place_entry';
    price?: number;
    currency?: string;
    description?: string;
    place_id?: number;
  };
}

export default function BookingModal({ isOpen, onClose, service }: BookingModalProps) {
  const { user, userToken } = useAuth();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    guest_count: 1,
    check_in_date: '',
    check_out_date: '',
    duration_days: 1,
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    special_requests: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        contact_name: `${user.firstName} ${user.lastName}`,
        contact_email: user.email || ''
      }));
    }
  }, [user]);

  useEffect(() => {
    calculateTotalPrice();
  }, [formData, service]);

  const calculateTotalPrice = () => {
    const basePrice = service.price || 0;
    const { guest_count, duration_days } = formData;
    
    let subtotal = basePrice * guest_count;
    
    if (service.type === 'accommodation' || service.type === 'guide_service') {
      subtotal *= duration_days;
    }
    
    const taxes = subtotal * 0.13; // 13% VAT
    // Only charge service fee if the base price is not free
    const fees = (basePrice > 0) ? 50 : 0; // Service fee only for paid services
    const total = subtotal + taxes + fees;
    
    setTotalPrice(total);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      
      // Auto-calculate duration for accommodations
      if (name === 'check_in_date' || name === 'check_out_date') {
        if (updated.check_in_date && updated.check_out_date) {
          const checkIn = new Date(updated.check_in_date);
          const checkOut = new Date(updated.check_out_date);
          const diffTime = checkOut.getTime() - checkIn.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          updated.duration_days = Math.max(1, diffDays);
        }
      }
      
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Debug logging
    console.log('=== BookingModal Debug Info ===');
    console.log('User object:', user);
    console.log('User token exists:', !!userToken);
    console.log('User token length:', userToken?.length);
    console.log('User token preview:', userToken?.substring(0, 20) + '...');
    console.log('LocalStorage userToken:', localStorage.getItem('userToken')?.substring(0, 20) + '...');
    console.log('Service details:', service);
    
    if (!user || !userToken) {
      console.error('User not authenticated, redirecting to login');
      router.push('/auth/login');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      // Validate authentication first
      if (!userToken) {
        throw new Error('Authentication token is missing. Please log in again.');
      }

      // Handle place entry booking - create a proper booking
      if (service.description?.includes('Entry ticket')) {
        // Create booking for place entry using place_entry type
        const bookingData = {
          booking_type: 'place_entry' as const,
          service_id: service.id,
          place_id: service.id, // Use place ID as service ID for entry tickets
          guest_count: parseInt(formData.guest_count.toString()),
          check_in_date: formData.check_in_date,
          check_out_date: formData.check_in_date, // Same day for entry tickets
          duration_days: 1,
          contact_name: formData.contact_name,
          contact_email: formData.contact_email,
          contact_phone: formData.contact_phone || undefined,
          special_requests: `Place entry ticket for ${service.name}`
        };
        
        console.log('Creating place entry booking with data:', bookingData);
        console.log('Using userToken for API call:', userToken?.substring(0, 20) + '...');
        
        const response = await apiClient.createUserBooking(userToken, bookingData);
        console.log('Place entry booking created successfully:', response);
        
        // For free bookings, redirect to success page directly
        if (totalPrice === 0) {
          // Mark booking as completed since no payment is required
          try {
            // Update booking status to confirmed for free bookings
            console.log('Free booking - no payment required, redirecting to success');
          } catch (error) {
            console.warn('Could not update free booking status:', error);
          }
          router.push(`/payment/success?booking_id=${response.booking.id}&free=true`);
        } else {
          // Redirect to payment page with booking ID for paid bookings
          const paymentParams = new URLSearchParams({
            booking_id: response.booking.id.toString(),
            amount: totalPrice.toString(),
            service_type: 'place_entry',
            service_name: service.name
          });
          
          router.push(`/payment/esewa?${paymentParams.toString()}`);
        }
        onClose();
        return;
      }
      
      // Regular service booking - validate all required fields
      if (!service.id || !service.type) {
        throw new Error('Service information is incomplete');
      }

      const bookingData = {
        booking_type: service.type,
        service_id: service.id,
        place_id: service.place_id,
        guest_count: parseInt(formData.guest_count.toString()),
        check_in_date: formData.check_in_date,
        check_out_date: formData.check_out_date || undefined,
        duration_days: parseInt(formData.duration_days.toString()),
        contact_name: formData.contact_name,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone || undefined,
        special_requests: formData.special_requests || undefined
      };
      
      console.log('Creating booking with data:', bookingData);
      console.log('Using token:', userToken ? 'Token exists' : 'No token');
      
      const response = await apiClient.createUserBooking(userToken, bookingData);
      console.log('Booking created successfully:', response);
      
      // For free bookings, redirect to success page directly
      if (totalPrice === 0) {
        console.log('Free service booking - no payment required, redirecting to success');
        router.push(`/payment/success?booking_id=${response.booking.id}&free=true`);
      } else {
        // Redirect to payment page for paid bookings
        const paymentParams = new URLSearchParams({
          booking_id: response.booking.id.toString(),
          amount: totalPrice.toString(),
          service_type: service.type,
          service_name: service.name
        });
        
        router.push(`/payment/esewa?${paymentParams.toString()}`);
      }
      onClose();
      
    } catch (error: any) {
      console.error('Booking error:', error);
      
      // Handle specific error types
      if (error.message?.includes('Invalid token') || error.message?.includes('Unauthorized')) {
        setError('Please log in again to continue with your booking.');
        setTimeout(() => {
          router.push('/auth/login');
        }, 2000);
      } else if (error.message?.includes('Invalid booking type')) {
        setError('This service type cannot be booked online. Please contact us directly.');
      } else {
        setError(error.message || 'Failed to create booking. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Show login prompt if user is not authenticated
  if (!user || !userToken) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Login Required</h2>
          <p className="text-gray-600 mb-6">Please log in to your account to book this service.</p>
          <div className="flex space-x-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => router.push('/auth/login')}
              className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
            >
              Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Book {service.name}</h2>
              <p className="text-gray-600 capitalize">{service.type.replace('_', ' ')}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Service Info */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">{service.name}</h3>
            {service.description && (
              <p className="text-gray-700 text-sm mb-3">{service.description}</p>
            )}
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Base Price:</span>
              <span className="font-semibold text-green-600">
                {service.price === null || service.price === 0 ? 
                  'Free' : 
                  `${service.currency || 'NPR'} ${service.price?.toLocaleString()}`
                }/
                {service.type === 'accommodation' ? 'night' : service.type === 'guide_service' ? 'day' : 'service'}
              </span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Booking Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Guest Count */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Guests
              </label>
              <select
                name="guest_count"
                value={formData.guest_count}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {[...Array(10)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1} guest{i > 0 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {service.type === 'accommodation' ? 'Check-in Date' : 'Start Date'}
                </label>
                <input
                  type="date"
                  name="check_in_date"
                  value={formData.check_in_date}
                  onChange={handleDateChange}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              {service.type === 'accommodation' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    name="check_out_date"
                    value={formData.check_out_date}
                    onChange={handleDateChange}
                    min={formData.check_in_date || new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    name="duration_days"
                    value={formData.duration_days}
                    onChange={handleInputChange}
                    min="1"
                    max="30"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              )}
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Contact Information</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="contact_name"
                    value={formData.contact_name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="contact_email"
                    value={formData.contact_email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Special Requests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Requests (Optional)
              </label>
              <textarea
                name="special_requests"
                value={formData.special_requests}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Any special requirements or requests..."
              />
            </div>

            {/* Price Breakdown */}
            <div className="bg-green-50 rounded-xl p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Price Breakdown</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>
                    Base Price × {formData.guest_count} guest{formData.guest_count > 1 ? 's' : ''}
                    {(service.type === 'accommodation' || service.type === 'guide_service') && ` × ${formData.duration_days} day${formData.duration_days > 1 ? 's' : ''}`}
                  </span>
                  <span>
                    {service.price === null || service.price === 0 ? 
                      'Free' : 
                      `NPR ${((service.price || 0) * formData.guest_count * (service.type === 'accommodation' || service.type === 'guide_service' ? formData.duration_days : 1)).toLocaleString()}`
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>VAT (13%)</span>
                  <span>
                    {service.price === null || service.price === 0 ? 
                      'Free' : 
                      `NPR ${(((service.price || 0) * formData.guest_count * (service.type === 'accommodation' || service.type === 'guide_service' ? formData.duration_days : 1)) * 0.13).toLocaleString()}`
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Service Fee</span>
                  <span>
                    {(service.price || 0) > 0 ? 'NPR 50' : 'Free'}
                  </span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total Amount</span>
                    <span className="text-green-600">
                      {totalPrice === 0 ? 'Free' : `NPR ${totalPrice.toLocaleString()}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating Booking...
                  </div>
                ) : (
                  totalPrice === 0 ? 'Book Now - Free' : `Book Now - NPR ${totalPrice.toLocaleString()}`
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

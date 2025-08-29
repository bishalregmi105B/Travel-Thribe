'use client';

import { useState, useEffect } from 'react';
import { useParams, notFound } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import Header from '@/components/Header';
import Link from 'next/link';

export default function BookingDetailPage() {
  const params = useParams();
  const bookingId = params?.id as string;
  const { user, userToken } = useAuth();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && userToken && bookingId) {
      loadBooking();
    }
  }, [user, userToken, bookingId]);

  const loadBooking = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getUserBooking(userToken!, parseInt(bookingId));
      setBooking(response);
    } catch (error: any) {
      console.error('Failed to load booking:', error);
      setError(error.message || 'Failed to load booking details');
      
      // Fallback to mock data for demo
      const mockBooking = {
        id: bookingId,
        booking_reference: 'BK20241201ABC123',
        service_name: 'Entry ticket for Everest Base Camp',
        booking_type: 'place_entry',
        booking_status: 'confirmed',
        payment_status: 'paid',
        check_in_date: '2024-12-15',
        check_out_date: null,
        duration_days: 1,
        guest_count: 2,
        base_price: 2000,
        taxes: 260,
        fees: 50,
        total_amount: 2310,
        currency: 'NPR',
        contact_name: 'Bishal Regmi',
        contact_email: 'regmibishal964@gmail.com',
        contact_phone: '9858425125',
        special_requests: 'Place entry ticket for Everest Base Camp',
        booked_at: '2024-11-20T10:00:00Z',
        payment_method: 'wallet',
        payment_reference: 'WALLET-1732781234567',
        transaction_id: 'TXN-1732781234567'
      };
      setBooking(mockBooking);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      await apiClient.cancelUserBooking(userToken!, parseInt(bookingId));
      setBooking({ ...booking, booking_status: 'cancelled' });
    } catch (error) {
      console.error('Failed to cancel booking:', error);
      alert('Failed to cancel booking. Please try again.');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending', icon: '⏳' },
      confirmed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Confirmed', icon: '✅' },
      completed: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Completed', icon: '🎯' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', label: 'Cancelled', icon: '❌' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
        <span className="mr-2">{config.icon}</span>
        {config.label}
      </span>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending Payment', icon: '💳' },
      paid: { bg: 'bg-green-100', text: 'text-green-800', label: 'Paid', icon: '💰' },
      failed: { bg: 'bg-red-100', text: 'text-red-800', label: 'Payment Failed', icon: '❌' },
      refunded: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Refunded', icon: '💸' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
        <span className="mr-2">{config.icon}</span>
        {config.label}
      </span>
    );
  };

  const getServiceTypeIcon = (type: string) => {
    switch (type) {
      case 'accommodation': return '🏨';
      case 'local_service': return '🎯';
      case 'guide_service': return '🥾';
      case 'place_entry': return '🎫';
      default: return '📋';
    }
  };

  const formatServiceType = (type: string) => {
    return type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center bg-white rounded-2xl shadow-lg p-8 max-w-md">
            <div className="text-6xl mb-4">🔒</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please Sign In</h2>
            <p className="text-gray-600 mb-6">You need to be signed in to view booking details</p>
            <Link
              href="/auth/login"
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center bg-white rounded-2xl shadow-lg p-8">
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Not Found</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Link
              href="/bookings"
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
            >
              Back to Bookings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!booking) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Link
              href="/bookings"
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Bookings
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Details</h1>
          <p className="text-gray-600">Reference: {booking.booking_reference}</p>
        </div>

        {/* Main Booking Card */}
        <div className="bg-white rounded-xl shadow-lg border">
          {/* Header Section */}
          <div className="border-b border-gray-200 p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="text-4xl">
                  {getServiceTypeIcon(booking.booking_type)}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {booking.service_name || `${formatServiceType(booking.booking_type)} Booking`}
                  </h2>
                  <div className="flex items-center space-x-4 mb-3">
                    {getStatusBadge(booking.booking_status)}
                    {getPaymentStatusBadge(booking.payment_status)}
                  </div>
                  <p className="text-sm text-gray-600">
                    Booked on {new Date(booking.booked_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Total Amount</p>
                <p className="text-3xl font-bold text-green-600">
                  {booking.currency} {booking.total_amount?.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Booking Information */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Service Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Information</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Service Type:</span>
                    <span className="font-medium">{formatServiceType(booking.booking_type)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check-in Date:</span>
                    <span className="font-medium">
                      {new Date(booking.check_in_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                  {booking.check_out_date ? (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Check-out Date:</span>
                      <span className="font-medium">
                        {new Date(booking.check_out_date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                  ) : (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium">{booking.duration_days} day{booking.duration_days > 1 ? 's' : ''}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Number of Guests:</span>
                    <span className="font-medium">{booking.guest_count} guest{booking.guest_count > 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name:</span>
                    <span className="font-medium">{booking.contact_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium">{booking.contact_email}</span>
                  </div>
                  {booking.contact_phone && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phone:</span>
                      <span className="font-medium">{booking.contact_phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Special Requests */}
            {booking.special_requests && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Special Requests</h3>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-gray-700">{booking.special_requests}</p>
                </div>
              </div>
            )}

            {/* Price Breakdown */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Breakdown</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Base Price:</span>
                    <span className="font-medium">{booking.currency} {booking.base_price?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Taxes (13% VAT):</span>
                    <span className="font-medium">{booking.currency} {booking.taxes?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Service Fee:</span>
                    <span className="font-medium">{booking.currency} {booking.fees?.toLocaleString()}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-lg font-semibold text-gray-900">Total:</span>
                      <span className="text-lg font-bold text-green-600">{booking.currency} {booking.total_amount?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            {booking.payment_status === 'paid' && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Information</h3>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Method:</span>
                      <span className="font-medium capitalize">{booking.payment_method || 'Unknown'}</span>
                    </div>
                    {booking.payment_reference && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Payment Reference:</span>
                        <span className="font-mono text-sm">{booking.payment_reference}</span>
                      </div>
                    )}
                    {booking.transaction_id && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Transaction ID:</span>
                        <span className="font-mono text-sm">{booking.transaction_id}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap gap-4">
              {booking.payment_status === 'pending' && (
                <Link
                  href={`/payment/esewa?booking_id=${booking.id}&amount=${booking.total_amount}&service_type=${booking.booking_type}&service_name=${booking.service_name}`}
                  className="bg-green-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-600 transition-colors"
                >
                  💳 Complete Payment
                </Link>
              )}
              
              {booking.booking_status === 'confirmed' && (
                <button className="bg-blue-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-600 transition-colors">
                  📄 Download Voucher
                </button>
              )}
              
              {booking.booking_status === 'pending' && (
                <button
                  onClick={handleCancelBooking}
                  className="bg-red-100 text-red-700 px-6 py-3 rounded-lg font-medium hover:bg-red-200 transition-colors"
                >
                  🗑️ Cancel Booking
                </button>
              )}
              
              {booking.payment_status === 'failed' && (
                <Link
                  href={`/payment/esewa?booking_id=${booking.id}&amount=${booking.total_amount}&service_type=${booking.booking_type}&service_name=${booking.service_name}`}
                  className="bg-yellow-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-yellow-600 transition-colors"
                >
                  🔄 Retry Payment
                </Link>
              )}

              <button
                onClick={() => window.print()}
                className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                🖨️ Print Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

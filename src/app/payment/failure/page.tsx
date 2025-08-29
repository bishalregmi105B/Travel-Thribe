'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import Link from 'next/link';

function PaymentFailureContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, userToken } = useAuth();
  
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  
  const bookingId = searchParams.get('booking_id');
  const errorMessage = searchParams.get('error') || 'Payment could not be processed';

  useEffect(() => {
    if (bookingId && userToken) {
      loadBookingDetails();
    }
  }, [bookingId, userToken]);

  const loadBookingDetails = async () => {
    try {
      setLoading(true);
      const bookingData = await apiClient.getUserBooking(userToken!, parseInt(bookingId!));
      setBooking(bookingData);
    } catch (error) {
      console.error('Failed to load booking:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRetryPayment = () => {
    setRetrying(true);
    if (booking) {
      router.push(`/payment/esewa?booking_id=${booking.id}&amount=${booking.total_amount}&service_type=${booking.booking_type}&service_name=${booking.contact_name}`);
    }
  };

  const handleCancelBooking = async () => {
    try {
      if (!userToken || !bookingId) return;
      
      await apiClient.cancelUserBooking(userToken!, parseInt(bookingId!));
      router.push('/bookings');
    } catch (error) {
      console.error('Failed to cancel booking:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Failure Message */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-500 to-pink-500 px-6 py-8 text-center">
            <div className="text-6xl mb-4">😞</div>
            <h1 className="text-3xl font-bold text-white mb-2">Payment Failed</h1>
            <p className="text-red-100">Don&apos;t worry, your booking is still pending</p>
          </div>

          {/* Error Details */}
          <div className="p-6">
            <div className="space-y-6">
              {/* Error Message */}
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-start space-x-3">
                  <svg className="w-5 h-5 text-red-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h3 className="font-semibold text-red-900">Payment Error</h3>
                    <p className="text-red-700 text-sm mt-1">{errorMessage}</p>
                  </div>
                </div>
              </div>

              {/* Booking Details */}
              {booking && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Booking Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Booking ID</p>
                      <p className="font-semibold text-gray-900">{booking.booking_reference}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        {booking.booking_status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Service Type</p>
                      <p className="font-semibold text-gray-900 capitalize">{booking.booking_type?.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Amount</p>
                      <p className="font-semibold text-gray-900">{booking.currency} {booking.total_amount}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Common Issues */}
              <div className="bg-blue-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Common Issues & Solutions</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mt-2"></span>
                    <div>
                      <span className="font-medium">Insufficient funds:</span>
                      <span className="text-gray-600"> Check your account balance or try a different payment method</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mt-2"></span>
                    <div>
                      <span className="font-medium">Network issues:</span>
                      <span className="text-gray-600"> Check your internet connection and try again</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mt-2"></span>
                    <div>
                      <span className="font-medium">Card issues:</span>
                      <span className="text-gray-600"> Verify your card details or contact your bank</span>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mt-2"></span>
                    <div>
                      <span className="font-medium">Session timeout:</span>
                      <span className="text-gray-600"> Your payment session may have expired, please try again</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* What You Can Do */}
              <div className="bg-green-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-3">What You Can Do</h3>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span>Your booking is still reserved for 30 minutes</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span>Try a different payment method</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span>Contact customer support for assistance</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span>Cancel this booking if no longer needed</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={handleRetryPayment}
                  disabled={retrying}
                  className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {retrying ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Redirecting...
                    </div>
                  ) : (
                    'Try Payment Again'
                  )}
                </button>
                
                <button
                  onClick={handleCancelBooking}
                  className="bg-gray-200 text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 transition-colors duration-200"
                >
                  Cancel Booking
                </button>
              </div>

              {/* Alternative Payment Methods */}
              <div className="border-t pt-6">
                <h4 className="font-medium text-gray-900 mb-4">Try Different Payment Methods</h4>
                <div className="grid grid-cols-3 gap-4">
                  <button
                    onClick={() => router.push(`/payment/esewa?booking_id=${bookingId}&amount=${booking?.total_amount}&service_type=${booking?.booking_type}&service_name=${booking?.contact_name}`)}
                    className="flex flex-col items-center space-y-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-2xl">💳</span>
                    <span className="text-sm font-medium">eSewa</span>
                  </button>
                  
                  <button
                    onClick={() => router.push(`/payment/paypal?booking_id=${bookingId}&amount=${booking?.total_amount}&service_type=${booking?.booking_type}&service_name=${booking?.contact_name}`)}
                    className="flex flex-col items-center space-y-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-2xl">💰</span>
                    <span className="text-sm font-medium">PayPal</span>
                  </button>
                  
                  <button
                    onClick={() => router.push(`/payment/esewa?booking_id=${bookingId}&amount=${booking?.total_amount}&service_type=${booking?.booking_type}&service_name=${booking?.contact_name}`)}
                    className="flex flex-col items-center space-y-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-2xl">👛</span>
                    <span className="text-sm font-medium">Wallet</span>
                  </button>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="border-t pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <Link
                    href="/bookings"
                    className="text-center py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    View All Bookings
                  </Link>
                  
                  <Link
                    href="/"
                    className="text-center py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Back to Home
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Support Information */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Need Immediate Help?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Customer Support</h4>
                <p className="text-sm text-gray-600">help@nepaltourism.com</p>
                <p className="text-sm text-blue-600">24/7 support available</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Emergency Hotline</h4>
                <p className="text-sm text-gray-600">+977-1-4123456</p>
                <p className="text-sm text-green-600">For urgent payment issues</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentFailurePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading payment status...</p>
        </div>
      </div>
    }>
      <PaymentFailureContent />
    </Suspense>
  );
}

'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import Link from 'next/link';

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, userToken } = useAuth();
  
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const bookingId = searchParams.get('booking_id');

  useEffect(() => {
    if (bookingId && userToken) {
      loadBookingDetails();
    } else {
      // No booking ID or token - redirect to login
      setLoading(false);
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

  const getPaymentMethodIcon = (method: string) => {
    switch (method?.toLowerCase()) {
      case 'esewa': return '💳';
      case 'paypal': 
      case 'paypal_demo': return '💰';
      case 'wallet': return '👛';
      default: return '💳';
    }
  };

  const getPaymentMethodName = (method: string) => {
    switch (method?.toLowerCase()) {
      case 'esewa': return 'eSewa';
      case 'paypal': return 'PayPal';
      case 'paypal_demo': return 'PayPal (Demo)';
      case 'wallet': return 'Demo Wallet';
      default: return 'Payment Gateway';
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
        {/* Success Message */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-3xl font-bold text-white mb-2">Payment Successful!</h1>
            <p className="text-green-100">Your booking has been confirmed</p>
          </div>

          {/* Booking Details */}
          <div className="p-6">
            {booking ? (
              <div className="space-y-6">
                {/* Booking Summary */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Booking Confirmation</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Booking ID</p>
                      <p className="font-semibold text-gray-900">{booking.booking_reference}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {booking.booking_status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Service Type</p>
                      <p className="font-semibold text-gray-900 capitalize">{booking.booking_type?.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Amount</p>
                      <p className="font-semibold text-green-600">{booking.currency} {booking.total_amount}</p>
                    </div>
                  </div>
                </div>

                {/* Payment Details */}
                <div className="bg-blue-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Payment Details</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Payment Method</span>
                      <div className="flex items-center space-x-2">
                        <span>{getPaymentMethodIcon(booking.payment_method)}</span>
                        <span className="font-medium">{getPaymentMethodName(booking.payment_method)}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Transaction ID</span>
                      <span className="font-medium font-mono text-sm">{booking.payment_reference}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Payment Status</span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {booking.payment_status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Payment Date</span>
                      <span className="font-medium">
                        {new Date(booking.booked_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="bg-orange-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Contact Information</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Name</span>
                      <span className="font-medium">{booking.contact_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Email</span>
                      <span className="font-medium">{booking.contact_email}</span>
                    </div>
                    {booking.contact_phone && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Phone</span>
                        <span className="font-medium">{booking.contact_phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Special Requests */}
                {booking.special_requests && (
                  <div className="bg-purple-50 rounded-xl p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">Special Requests</h3>
                    <p className="text-gray-700">{booking.special_requests}</p>
                  </div>
                )}

                {/* Next Steps */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">What's Next?</h3>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                      <span>A confirmation email has been sent to {booking.contact_email}</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                      <span>The service provider will contact you within 24 hours</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                      <span>You can view and manage this booking in your account</span>
                    </li>
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Link
                    href="/bookings"
                    className="bg-orange-500 text-white py-3 px-6 rounded-xl font-semibold text-center hover:bg-orange-600 transition-colors duration-200"
                  >
                    View All Bookings
                  </Link>
                  
                  <Link
                    href="/"
                    className="bg-gray-200 text-gray-700 py-3 px-6 rounded-xl font-semibold text-center hover:bg-gray-300 transition-colors duration-200"
                  >
                    Back to Home
                  </Link>
                  
                  <button
                    onClick={() => window.print()}
                    className="bg-blue-500 text-white py-3 px-6 rounded-xl font-semibold hover:bg-blue-600 transition-colors duration-200"
                  >
                    Print Receipt
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">❌</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Booking Not Found</h3>
                <p className="text-gray-600 mb-6">We couldn't find the booking details for this payment.</p>
                <Link
                  href="/bookings"
                  className="bg-orange-500 text-white py-2 px-6 rounded-lg font-medium hover:bg-orange-600"
                >
                  View All Bookings
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Support Information */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Need Help?</h3>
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
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Phone Support</h4>
                <p className="text-sm text-gray-600">+977-1-4123456</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading payment confirmation...</p>
        </div>
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  );
}

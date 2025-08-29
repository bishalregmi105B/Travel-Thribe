'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';

function EsewaPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, userToken } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [bookingData, setBookingData] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState('esewa');
  
  // Get booking details from URL params
  const bookingId = searchParams.get('booking_id');
  const amount = searchParams.get('amount');
  const serviceType = searchParams.get('service_type');
  const serviceName = searchParams.get('service_name');

  useEffect(() => {
    if (bookingId && userToken) {
      loadBookingDetails();
    }
  }, [bookingId, userToken]);

  const loadBookingDetails = async () => {
    try {
      if (!userToken) return;
      const booking = await apiClient.getUserBooking(userToken, parseInt(bookingId!));
      setBookingData(booking);
    } catch (error) {
      console.error('Failed to load booking:', error);
    }
  };

  const handleEsewaPayment = async () => {
    setLoading(true);
    try {
      // eSewa payment integration
      const paymentData = {
        amount: amount,
        tax_amount: "0",
        total_amount: amount,
        transaction_uuid: `TXN-${Date.now()}`,
        product_code: "EPAYTEST",
        product_service_charge: "0",
        product_delivery_charge: "0",
        success_url: `${window.location.origin}/payment/success?booking_id=${bookingId}`,
        failure_url: `${window.location.origin}/payment/failure?booking_id=${bookingId}`,
        signed_field_names: "total_amount,transaction_uuid,product_code"
      };

      // Create eSewa form and submit
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = 'https://uat.esewa.com.np/epay/main'; // Test URL
      
      Object.keys(paymentData).forEach(key => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = (paymentData as any)[key];
        form.appendChild(input);
      });
      
      document.body.appendChild(form);
      form.submit();
      
    } catch (error) {
      console.error('Payment failed:', error);
      setLoading(false);
    }
  };

  const handlePayPalPayment = async () => {
    setLoading(true);
    try {
      // Redirect to PayPal page
      router.push(`/payment/paypal?booking_id=${bookingId}&amount=${amount}&service_type=${serviceType}&service_name=${serviceName}`);
    } catch (error) {
      console.error('PayPal redirect failed:', error);
      setLoading(false);
    }
  };

  const handleWalletPayment = async () => {
    setLoading(true);
    try {
      // Validate authentication
      if (!user || !userToken) {
        console.error('User not authenticated');
        alert('Please log in to continue with payment');
        router.push('/auth/login');
        return;
      }

      // Validate booking exists (required for all payment types now)
      if (!bookingId) {
        console.error('No booking ID provided');
        alert('Booking information is missing. Please create a booking first.');
        router.push('/');
        return;
      }

      console.log('Processing wallet payment for booking:', bookingId);
      console.log('User authenticated:', !!user);
      console.log('Token exists:', !!userToken);
      
      // Make API call to update booking status to paid
      const paymentResult = await apiClient.updateBookingStatus(parseInt(bookingId), 'paid');
      
      console.log('Payment update successful:', paymentResult);
      router.push(`/payment/success?booking_id=${bookingId}`);
      
    } catch (error: any) {
      console.error('Wallet payment error details:', error);
      
      // Handle specific error types
      if (error.message?.includes('Invalid token') || error.message?.includes('Unauthorized')) {
        alert('Your session has expired. Please log in again.');
        router.push('/auth/login');
      } else if (error.message?.includes('Booking not found')) {
        alert('Booking not found. Please create a new booking.');
        router.push('/');
      } else {
        alert(`Payment failed: ${error.message || 'Unknown error occurred'}`);
      }
      
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please Sign In</h2>
          <p className="text-gray-600 mb-6">You need to be signed in to make payments</p>
          <button
            onClick={() => router.push('/auth/login')}
            className="bg-orange-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-600"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center space-x-4 mb-6">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Complete Payment</h1>
              <p className="text-gray-600">Choose your preferred payment method</p>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Booking Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Service:</span>
                <span className="font-medium">{serviceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Type:</span>
                <span className="font-medium capitalize">{serviceType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Booking ID:</span>
                <span className="font-medium">{bookingId}</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="text-lg font-semibold">Total Amount:</span>
                  <span className="text-lg font-bold text-green-600">NPR {amount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Select Payment Method</h3>
            
            {/* eSewa Payment */}
            <div 
              className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                paymentMethod === 'esewa' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setPaymentMethod('esewa')}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <img 
                      src="/esewa-logo.png" 
                      alt="eSewa" 
                      className="w-8 h-8"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                    <span className="hidden text-green-600 font-bold text-lg">💳</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">eSewa</h4>
                    <p className="text-sm text-gray-600">Pay with eSewa digital wallet</p>
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 ${
                  paymentMethod === 'esewa' ? 'border-green-500 bg-green-500' : 'border-gray-300'
                }`}>
                  {paymentMethod === 'esewa' && (
                    <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                  )}
                </div>
              </div>
            </div>

            {/* PayPal Payment */}
            <div 
              className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                paymentMethod === 'paypal' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setPaymentMethod('paypal')}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-lg">💰</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">PayPal</h4>
                    <p className="text-sm text-gray-600">Pay with PayPal (International)</p>
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 ${
                  paymentMethod === 'paypal' ? 'border-blue-500 bg-blue-500' : 'border-gray-300'
                }`}>
                  {paymentMethod === 'paypal' && (
                    <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                  )}
                </div>
              </div>
            </div>

            {/* Demo Wallet Payment */}
            <div 
              className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                paymentMethod === 'wallet' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setPaymentMethod('wallet')}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-lg">👛</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Demo Wallet</h4>
                    <p className="text-sm text-gray-600">Instant payment (Demo mode)</p>
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 ${
                  paymentMethod === 'wallet' ? 'border-purple-500 bg-purple-500' : 'border-gray-300'
                }`}>
                  {paymentMethod === 'wallet' && (
                    <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Payment Button */}
          <div className="mt-8">
            <button
              onClick={() => {
                if (paymentMethod === 'esewa') handleEsewaPayment();
                else if (paymentMethod === 'paypal') handlePayPalPayment();
                else if (paymentMethod === 'wallet') handleWalletPayment();
              }}
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-orange-600 hover:to-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </div>
              ) : (
                `Pay NPR ${amount} with ${
                  paymentMethod === 'esewa' ? 'eSewa' : 
                  paymentMethod === 'paypal' ? 'PayPal' : 
                  'Demo Wallet'
                }`
              )}
            </button>
          </div>

          {/* Security Notice */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <div>
                <h4 className="text-sm font-medium text-blue-900">Secure Payment</h4>
                <p className="text-sm text-blue-700">Your payment information is encrypted and secure. This is a demo environment for testing purposes.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EsewaPaymentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading payment details...</p>
      </div>
    </div>}>
      <EsewaPaymentContent />
    </Suspense>
  );
}

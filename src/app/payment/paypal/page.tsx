'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';

function PayPalPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, userToken } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  
  // Get booking details from URL params
  const bookingId = searchParams.get('booking_id');
  const amount = searchParams.get('amount');
  const serviceType = searchParams.get('service_type');
  const serviceName = searchParams.get('service_name');

  // Convert NPR to USD (approximate rate for demo)
  const usdAmount = amount ? (parseFloat(amount) / 130).toFixed(2) : '0.00';

  useEffect(() => {
    // Load PayPal SDK
    if (!document.querySelector('#paypal-sdk')) {
      const script = document.createElement('script');
      script.id = 'paypal-sdk';
      script.src = 'https://www.paypal.com/sdk/js?client-id=demo_client_id&currency=USD';
      script.async = true;
      script.onload = initializePayPal;
      document.head.appendChild(script);
    } else {
      initializePayPal();
    }
  }, []);

  const initializePayPal = () => {
    if (typeof window !== 'undefined' && (window as any).paypal) {
      (window as any).paypal.Buttons({
        createOrder: (data: any, actions: any) => {
          return actions.order.create({
            purchase_units: [{
              amount: {
                value: usdAmount,
                currency_code: 'USD'
              },
              description: `Booking for ${serviceName} - ${serviceType}`,
              reference_id: bookingId
            }]
          });
        },
        onApprove: async (data: any, actions: any) => {
          setProcessingPayment(true);
          try {
            const order = await actions.order.capture();
            await handlePaymentSuccess(order);
          } catch (error) {
            console.error('PayPal payment failed:', error);
            setProcessingPayment(false);
          }
        },
        onError: (err: any) => {
          console.error('PayPal error:', err);
          setProcessingPayment(false);
        },
        onCancel: () => {
          console.log('PayPal payment cancelled');
          setProcessingPayment(false);
        }
      }).render('#paypal-button-container');
    }
  };

  const handlePaymentSuccess = async (paypalOrder: any) => {
    try {
      if (!userToken) return;
      
      await apiClient.updateBookingStatus(parseInt(bookingId!), 'paid');
      
      router.push(`/payment/success?booking_id=${bookingId}`);
    } catch (error) {
      console.error('Failed to update payment status:', error);
      setProcessingPayment(false);
    }
  };

  const handleDemoPayment = async () => {
    setLoading(true);
    try {
      // Validate authentication
      if (!userToken) {
        console.error('User not authenticated');
        alert('Please log in to continue with payment');
        router.push('/auth/login');
        return;
      }

      // Validate booking
      if (!bookingId) {
        console.error('No booking ID provided');
        alert('Booking information is missing. Please create a booking first.');
        router.push('/');
        return;
      }
      
      console.log('Processing PayPal demo payment for booking:', bookingId);
      
      // Update payment via API
      await apiClient.updateBookingStatus(parseInt(bookingId!), 'paid');
      
      router.push(`/payment/success?booking_id=${bookingId}`);
    } catch (error: any) {
      console.error('Demo payment error details:', error);
      
      // Handle specific error types
      if (error.message?.includes('Invalid token') || error.message?.includes('Unauthorized')) {
        alert('Your session has expired. Please log in again.');
        router.push('/auth/login');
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
              <h1 className="text-2xl font-bold text-gray-900">PayPal Payment</h1>
              <p className="text-gray-600">Complete your payment with PayPal</p>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Payment Summary</h3>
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
                  <span className="text-gray-600">Amount (NPR):</span>
                  <span className="font-medium">NPR {amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-lg font-semibold">Total (USD):</span>
                  <span className="text-lg font-bold text-blue-600">${usdAmount}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Exchange rate: 1 USD = 130 NPR (approximate)
                </p>
              </div>
            </div>
          </div>

          {/* Processing Overlay */}
          {processingPayment && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Payment</h3>
                <p className="text-gray-600">Please wait while we confirm your payment...</p>
              </div>
            </div>
          )}

          {/* PayPal Button Container */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Pay with PayPal</h3>
            <div id="paypal-button-container" className="mb-4"></div>
          </div>

          {/* Demo Payment Option */}
          <div className="border-t pt-6">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
              <div className="flex items-start space-x-3">
                <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h4 className="text-sm font-medium text-blue-900">Demo Mode</h4>
                  <p className="text-sm text-blue-700">
                    This is a demo environment. You can use the demo payment button below to simulate a successful PayPal payment.
                  </p>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleDemoPayment}
              disabled={loading || processingPayment}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing Demo Payment...
                </div>
              ) : (
                `Demo Payment - $${usdAmount}`
              )}
            </button>
          </div>

          {/* Security Notice */}
          <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-gray-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <div>
                <h4 className="text-sm font-medium text-gray-900">Secure Payment</h4>
                <p className="text-sm text-gray-600">
                  Your payment is processed securely through PayPal. We never store your payment information.
                </p>
              </div>
            </div>
          </div>

          {/* Alternative Payment Options */}
          <div className="mt-6 pt-6 border-t">
            <h4 className="font-medium text-gray-900 mb-4">Other Payment Options</h4>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => router.push(`/payment/esewa?booking_id=${bookingId}&amount=${amount}&service_type=${serviceType}&service_name=${serviceName}`)}
                className="flex items-center justify-center space-x-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <span className="text-green-600">💳</span>
                <span className="text-sm font-medium">eSewa</span>
              </button>
              
              <button
                onClick={() => router.push(`/payment/esewa?booking_id=${bookingId}&amount=${amount}&service_type=${serviceType}&service_name=${serviceName}`)}
                className="flex items-center justify-center space-x-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <span className="text-purple-600">👛</span>
                <span className="text-sm font-medium">Other Methods</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PayPalPaymentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading PayPal payment...</p>
        </div>
      </div>
    }>
      <PayPalPaymentContent />
    </Suspense>
  );
}

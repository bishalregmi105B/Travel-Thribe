'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import Header from '@/components/Header';
import Link from 'next/link';
import { BookingAssistant } from '@/components/ai/adapters/tourism';

export default function BookingsPage() {
  const { user, userToken } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [pagination, setPagination] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [stats, setStats] = useState<any>(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    if (user && userToken) {
      loadBookings();
      loadStats();
    }
  }, [user, userToken, activeTab, currentPage]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      
      const response = await apiClient.getUserBookings(userToken!, {
        page: currentPage,
        per_page: 10,
        status: activeTab === 'all' ? undefined : activeTab
      });
      
      setBookings(response.bookings);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Failed to load bookings:', error);
      // Fallback to mock data for demo
      const mockBookings = [
        {
          id: '1',
          booking_reference: 'BK20241201ABC123',
          service_name: 'Everest Base Camp Trek',
          booking_type: 'guide_service',
          booking_status: 'confirmed',
          payment_status: 'paid',
          check_in_date: '2024-12-15',
          check_out_date: '2024-12-25',
          guest_count: 2,
          total_amount: 85000,
          currency: 'NPR',
          contact_name: 'John Doe',
          contact_email: 'john@example.com',
          booked_at: '2024-11-20T10:00:00Z'
        }
      ];
      setBookings(mockBookings);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      // Calculate stats from bookings
      const totalBookings = bookings.length;
      const confirmedBookings = bookings.filter(b => b.booking_status === 'confirmed').length;
      const completedBookings = bookings.filter(b => b.booking_status === 'completed').length;
      const totalSpent = bookings.reduce((sum, b) => sum + (b.total_amount || 0), 0);
      
      setStats({
        total: totalBookings,
        confirmed: confirmedBookings,
        completed: completedBookings,
        totalSpent: totalSpent
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      await apiClient.cancelUserBooking(bookingId, userToken!);
      loadBookings(); // Refresh the list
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
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <span className="mr-1">{config.icon}</span>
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
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <span className="mr-1">{config.icon}</span>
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
            <p className="text-gray-600 mb-6">You need to be signed in to view your bookings</p>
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
              <p className="text-gray-600">Manage your travel bookings and reservations</p>
            </div>
            <Link
              href="/"
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
            >
              + New Booking
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="text-2xl font-bold text-blue-600 mb-1">{stats?.total || bookings.length}</div>
            <div className="text-sm text-gray-600">Total Bookings</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {stats?.confirmed || bookings.filter(b => b.booking_status === 'confirmed').length}
            </div>
            <div className="text-sm text-gray-600">Confirmed</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="text-2xl font-bold text-orange-600 mb-1">
              {stats?.completed || bookings.filter(b => b.booking_status === 'completed').length}
            </div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              NPR {(stats?.totalSpent || bookings.reduce((sum, b) => sum + (b.total_amount || 0), 0)).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total Spent</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'all', label: 'All Bookings', count: bookings.length },
                { id: 'pending', label: 'Pending' },
                { id: 'confirmed', label: 'Confirmed' },
                { id: 'completed', label: 'Completed' },
                { id: 'cancelled', label: 'Cancelled' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setCurrentPage(1);
                  }}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  {tab.count && activeTab === 'all' && (
                    <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
            <div className="text-6xl mb-4">
              {activeTab === 'all' ? '📋' : activeTab === 'pending' ? '⏳' : activeTab === 'confirmed' ? '✅' : activeTab === 'completed' ? '🎯' : '❌'}
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No {activeTab === 'all' ? '' : activeTab} bookings found
            </h3>
            <p className="text-gray-600 mb-6">
              {activeTab === 'all' 
                ? "You haven't made any bookings yet. Start exploring!" 
                : `You don't have any ${activeTab} bookings.`}
            </p>
            <Link
              href="/"
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200"
            >
              Explore Destinations
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-start space-x-4">
                      <div className="text-3xl">
                        {getServiceTypeIcon(booking.booking_type)}
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-1">
                          {booking.service_name || `${formatServiceType(booking.booking_type)} Booking`}
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">
                          Booking ID: <span className="font-mono">{booking.booking_reference}</span>
                        </p>
                        <div className="flex items-center space-x-3">
                          {getStatusBadge(booking.booking_status)}
                          {getPaymentStatusBadge(booking.payment_status)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Total Amount</p>
                      <p className="text-2xl font-bold text-green-600">
                        {booking.currency} {booking.total_amount?.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 bg-gray-50 rounded-lg p-4">
                    <div>
                      <p className="text-sm text-gray-600">Service Type</p>
                      <p className="font-medium">{formatServiceType(booking.booking_type)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Check-in Date</p>
                      <p className="font-medium">
                        {new Date(booking.check_in_date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Duration / Check-out</p>
                      <p className="font-medium">
                        {booking.check_out_date 
                          ? new Date(booking.check_out_date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })
                          : `${booking.duration_days} day${booking.duration_days > 1 ? 's' : ''}`
                        }
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Guests</p>
                      <p className="font-medium">{booking.guest_count} guest{booking.guest_count > 1 ? 's' : ''}</p>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="bg-blue-50 rounded-lg p-4 mb-6">
                    <h4 className="font-medium text-gray-900 mb-2">Contact Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Name: </span>
                        <span className="font-medium">{booking.contact_name}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Email: </span>
                        <span className="font-medium">{booking.contact_email}</span>
                      </div>
                      {booking.contact_phone && (
                        <div>
                          <span className="text-gray-600">Phone: </span>
                          <span className="font-medium">{booking.contact_phone}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-gray-600">Booked: </span>
                        <span className="font-medium">
                          {new Date(booking.booked_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Special Requests */}
                  {booking.special_requests && (
                    <div className="bg-yellow-50 rounded-lg p-4 mb-6">
                      <h4 className="font-medium text-gray-900 mb-2">Special Requests</h4>
                      <p className="text-sm text-gray-700">{booking.special_requests}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href={`/bookings/${booking.id}`}
                      className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition-colors"
                    >
                      📋 View Details
                    </Link>
                    
                    {booking.payment_status === 'pending' && (
                      <Link
                        href={`/payment/esewa?booking_id=${booking.id}&amount=${booking.total_amount}&service_type=${booking.booking_type}&service_name=${booking.service_name}`}
                        className="bg-green-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-600 transition-colors"
                      >
                        💳 Complete Payment
                      </Link>
                    )}
                    
                    {booking.booking_status === 'confirmed' && (
                      <button className="bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors">
                        📄 Download Voucher
                      </button>
                    )}
                    
                    {booking.booking_status === 'pending' && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        className="bg-red-100 text-red-700 px-4 py-2 rounded-lg font-medium hover:bg-red-200 transition-colors"
                      >
                        🗑️ Cancel Booking
                      </button>
                    )}
                    
                    {booking.payment_status === 'failed' && (
                      <Link
                        href={`/payment/esewa?booking_id=${booking.id}&amount=${booking.total_amount}&service_type=${booking.booking_type}&service_name=${booking.service_name}`}
                        className="bg-yellow-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-yellow-600 transition-colors"
                      >
                        🔄 Retry Payment
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="bg-white rounded-xl shadow-sm border p-6 mt-8">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing page {pagination.page} of {pagination.pages} ({pagination.total} total bookings)
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={!pagination.has_prev}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(pagination.pages, currentPage + 1))}
                  disabled={!pagination.has_next}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AI Assistant Floating Button */}
        <button
          onClick={() => setShowAIAssistant(true)}
          className="fixed bottom-6 right-6 w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center group z-50 hover:scale-105"
          aria-label="Open Booking Assistant"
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
          <BookingAssistant
            bookingType={bookings.length > 0 ? bookings[0].booking_type : 'place_entry'}
            serviceName={bookings.length > 0 ? bookings[0].service_name : undefined}
            bookings={bookings}
            onClose={() => setShowAIAssistant(false)}
          />
        )}
      </div>
    </div>
  );
}
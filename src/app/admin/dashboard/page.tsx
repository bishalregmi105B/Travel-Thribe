'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/lib/api';
import { ServiceProvider, ServiceBooking, Accommodation, LocalService, GuideService } from '@/lib/types';
import { AdminDashboardAssistant } from '@/components/ai/adapters/tourism';

interface DashboardStats {
  total_accommodations: number;
  total_services: number;
  total_guides: number;
  total_bookings: number;
  average_rating: number;
  total_reviews: number;
  verification_status: string;
  is_active: boolean;
  recent_bookings_count: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<ServiceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'listings' | 'profile'>('overview');
  
  // Listings state
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [localServices, setLocalServices] = useState<LocalService[]>([]);
  const [guideServices, setGuideServices] = useState<GuideService[]>([]);
  const [listingsLoading, setListingsLoading] = useState(false);
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [addModalType, setAddModalType] = useState<'accommodation' | 'service' | 'guide' | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (provider) {
      loadDashboardData();
    }
  }, [provider]);

  useEffect(() => {
    if (provider && activeTab === 'listings') {
      loadListings();
    }
  }, [provider, activeTab]);

  const checkAuth = () => {
    const token = localStorage.getItem('adminToken');
    const userStr = localStorage.getItem('adminUser');
    
    if (!token || !userStr) {
      router.push('/admin/login');
      return;
    }

    try {
      const user = JSON.parse(userStr);
      setProvider(user);
    } catch (error) {
      router.push('/admin/login');
    }
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      if (!token) return;

      const [statsResponse, bookingsResponse] = await Promise.all([
        apiClient.getServiceProviderDashboardStats(token),
        apiClient.getUpcomingBookings(token, 5)
      ]);

      setStats(statsResponse);
      setRecentBookings(bookingsResponse.bookings || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadListings = async () => {
    try {
      setListingsLoading(true);
      const token = localStorage.getItem('adminToken');
      if (!token || !provider) return;

      // Use proper provider-specific API methods
      const [accommodationsRes, servicesRes, guidesRes] = await Promise.all([
        apiClient.getMyAccommodations(token),
        apiClient.getMyLocalServices(token), 
        apiClient.getMyGuideServices(token)
      ]);

      // Handle the response properly - the items are already arrays
      setAccommodations((accommodationsRes as any).items || (accommodationsRes as any).accommodations || []);
      setLocalServices((servicesRes as any).items || (servicesRes as any).services || []);
      setGuideServices((guidesRes as any).items || (guidesRes as any).guides || []);
    } catch (error) {
      console.error('Failed to load listings:', error);
      setError('Failed to load listings');
    } finally {
      setListingsLoading(false);
    }
  };

  const handleAddListing = (type: 'accommodation' | 'service' | 'guide') => {
    setAddModalType(type);
    setShowAddModal(true);
  };

  const handleEditListing = (item: any, type: 'accommodation' | 'service' | 'guide') => {
    setEditingItem({ ...item, type });
    setAddModalType(type);
    setShowAddModal(true);
  };

  const handleDeleteListing = async (id: string | number, type: 'accommodation' | 'service' | 'guide') => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;

      const numericId = typeof id === 'string' ? parseInt(id) : id;

      switch (type) {
        case 'accommodation':
          await apiClient.deleteAccommodation(token, numericId);
          setAccommodations(prev => prev.filter(item => item.id !== id));
          break;
        case 'service':
          await apiClient.deleteLocalService(token, numericId);
          setLocalServices(prev => prev.filter(item => item.id !== id));
          break;
        case 'guide':
          await apiClient.deleteGuideService(token, numericId);
          setGuideServices(prev => prev.filter(item => item.id !== id));
          break;
      }
      
      // Reload stats
      await loadDashboardData();
    } catch (error) {
      console.error('Failed to delete listing:', error);
      alert('Failed to delete listing');
    }
  };

  const toggleListingStatus = async (id: string | number, type: 'accommodation' | 'service' | 'guide', currentStatus: boolean) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;

      const newStatus = !currentStatus;
      const numericId = typeof id === 'string' ? parseInt(id) : id;
      
      switch (type) {
        case 'accommodation':
          await apiClient.updateAccommodation(token, numericId, { is_active: newStatus });
          setAccommodations(prev => prev.map(item => 
            item.id === id ? { ...item, is_active: newStatus } : item
          ));
          break;
        case 'service':
          await apiClient.updateLocalService(token, numericId, { is_active: newStatus });
          setLocalServices(prev => prev.map(item => 
            item.id === id ? { ...item, is_active: newStatus } : item
          ));
          break;
        case 'guide':
          await apiClient.updateGuideService(token, numericId, { is_active: newStatus });
          setGuideServices(prev => prev.map(item => 
            item.id === id ? { ...item, is_active: newStatus } : item
          ));
          break;
      }
    } catch (error) {
      console.error('Failed to toggle status:', error);
      alert('Failed to update status');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    router.push('/admin/login');
  };

  const getVerificationBadge = (status: string) => {
    const badges: Record<string, { color: string; text: string; icon: string }> = {
      'Verified': { color: 'bg-green-100 text-green-800', text: 'Verified', icon: '✅' },
      'Pending': { color: 'bg-yellow-100 text-yellow-800', text: 'Pending Review', icon: '⏳' },
      'Rejected': { color: 'bg-red-100 text-red-800', text: 'Rejected', icon: '❌' }
    };
    
    const badge = badges[status] || badges['Pending'];
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${badge.color}`}>
        {badge.icon} {badge.text}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getBookingStatusBadge = (status: string) => {
    const badges: Record<string, { color: string; icon: string }> = {
      'Confirmed': { color: 'bg-green-100 text-green-800', icon: '✅' },
      'Pending': { color: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
      'Cancelled': { color: 'bg-red-100 text-red-800', icon: '❌' },
      'Completed': { color: 'bg-blue-100 text-blue-800', icon: '✨' }
    };
    
    const badge = badges[status] || badges['Pending'];
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.icon} {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold text-blue-600 mr-8">
                🏔️ Nepal Smart Cities
              </Link>
              <nav className="hidden md:flex space-x-8">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`text-sm font-medium ${
                    activeTab === 'overview' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab('bookings')}
                  className={`text-sm font-medium ${
                    activeTab === 'bookings' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Bookings
                </button>
                <button
                  onClick={() => setActiveTab('listings')}
                  className={`text-sm font-medium ${
                    activeTab === 'listings' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  My Listings
                </button>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`text-sm font-medium ${
                    activeTab === 'profile' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Profile
                </button>
              </nav>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{provider?.business_name}</p>
                <p className="text-xs text-gray-500">{provider?.business_type}</p>
              </div>
              <button
                onClick={handleLogout}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {provider?.owner_name}! 👋
              </h1>
              <p className="text-gray-600 mt-1">
                Manage your business and track your performance
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {getVerificationBadge(provider?.verification_status || 'Pending')}
              {provider?.is_active ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  🟢 Active
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                  🔴 Inactive
                </span>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center">
                    <div className="text-3xl mr-4">🏨</div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Accommodations</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.total_accommodations}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center">
                    <div className="text-3xl mr-4">🎯</div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Services</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.total_services}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center">
                    <div className="text-3xl mr-4">🥾</div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Guides</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.total_guides}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center">
                    <div className="text-3xl mr-4">📋</div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.total_bookings}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center">
                    <div className="text-3xl mr-4">⭐</div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Average Rating</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.average_rating.toFixed(1)}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center">
                    <div className="text-3xl mr-4">💬</div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Reviews</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.total_reviews}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center">
                    <div className="text-3xl mr-4">🔥</div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Recent Bookings</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.recent_bookings_count}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-500 to-green-500 rounded-xl p-6 text-white">
                  <div className="flex items-center">
                    <div className="text-3xl mr-4">✨</div>
                    <div>
                      <p className="text-sm font-medium opacity-90">Status</p>
                      <p className="text-lg font-bold">
                        {stats.verification_status === 'Verified' ? 'All Good!' : 'Pending Review'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button 
                  onClick={() => handleAddListing('accommodation')}
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  <div className="text-2xl mr-3">🏨</div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900">Add Accommodation</p>
                    <p className="text-sm text-gray-600">List a new property</p>
                  </div>
                </button>

                <button 
                  onClick={() => handleAddListing('service')}
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  <div className="text-2xl mr-3">🎯</div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900">Add Service</p>
                    <p className="text-sm text-gray-600">Create a new service</p>
                  </div>
                </button>

                <button 
                  onClick={() => handleAddListing('guide')}
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  <div className="text-2xl mr-3">🥾</div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900">Add Guide</p>
                    <p className="text-sm text-gray-600">Register a guide profile</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Recent Bookings Preview */}
            {recentBookings.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Bookings</h3>
                  <button
                    onClick={() => setActiveTab('bookings')}
                    className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                  >
                    View all →
                  </button>
                </div>
                <div className="space-y-4">
                  {recentBookings.slice(0, 3).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">#{booking.booking_number}</p>
                        <p className="text-sm text-gray-600">{booking.customer_name}</p>
                        <p className="text-xs text-gray-500">{formatDate(booking.check_in_date)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-600">
                          {booking.currency_code} {booking.total_amount.toLocaleString()}
                        </p>
                        {getBookingStatusBadge(booking.booking_status)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">All Bookings</h3>
            {recentBookings.length > 0 ? (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-semibold text-gray-900">Booking #{booking.booking_number}</h4>
                        <p className="text-gray-600">{booking.customer_name}</p>
                        <p className="text-sm text-gray-500">{booking.customer_email}</p>
                      </div>
                      <div className="text-right">
                        {getBookingStatusBadge(booking.booking_status)}
                        <p className="font-semibold text-green-600 mt-2">
                          {booking.currency_code} {booking.total_amount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Check-in</p>
                        <p className="font-medium">{formatDate(booking.check_in_date)}</p>
                      </div>
                      {booking.check_out_date && (
                        <div>
                          <p className="text-gray-600">Check-out</p>
                          <p className="font-medium">{formatDate(booking.check_out_date)}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-gray-600">Group Size</p>
                        <p className="font-medium">{booking.group_size} {booking.group_size === 1 ? 'person' : 'people'}</p>
                      </div>
                    </div>

                    {booking.special_requests && (
                      <div className="mt-4">
                        <p className="text-gray-600 text-sm">Special Requests</p>
                        <p className="text-gray-800">{booking.special_requests}</p>
                      </div>
                    )}

                    <div className="flex space-x-2 mt-4">
                      <button className="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors duration-200">
                        View Details
                      </button>
                      {booking.booking_status === 'Pending' && (
                        <button className="bg-green-100 text-green-800 px-3 py-1 rounded-lg text-sm font-medium hover:bg-green-200 transition-colors duration-200">
                          Confirm
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings yet</h3>
                <p className="text-gray-600">Your bookings will appear here once customers start booking your services.</p>
              </div>
            )}
          </div>
        )}

        {/* Listings Tab */}
        {activeTab === 'listings' && provider && (
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">My Listings</h3>
                <div className="flex space-x-3">
                  <button 
                    onClick={() => handleAddListing('accommodation')}
                    className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors duration-200"
                  >
                    + Add Accommodation
                  </button>
                  <button 
                    onClick={() => handleAddListing('service')}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200"
                  >
                    + Add Service
                  </button>
                  <button 
                    onClick={() => handleAddListing('guide')}
                    className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors duration-200"
                  >
                    + Add Guide Service
                  </button>
                </div>
              </div>

              {/* Stats Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="text-2xl mr-3">🏨</div>
                    <div>
                      <p className="text-sm text-green-600 font-medium">Accommodations</p>
                      <p className="text-2xl font-bold text-green-700">{stats?.total_accommodations || 0}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="text-2xl mr-3">🎯</div>
                    <div>
                      <p className="text-sm text-blue-600 font-medium">Local Services</p>
                      <p className="text-2xl font-bold text-blue-700">{stats?.total_services || 0}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="text-2xl mr-3">🥾</div>
                    <div>
                      <p className="text-sm text-purple-600 font-medium">Guide Services</p>
                      <p className="text-2xl font-bold text-purple-700">{stats?.total_guides || 0}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Listings */}
              <div className="space-y-4">
                <h4 className="text-md font-semibold text-gray-900">Recent Listings</h4>
                
                {listingsLoading ? (
                  <div className="space-y-3">
                    {Array(3).fill(0).map((_, i) => (
                      <div key={i} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg animate-pulse">
                        <div className="flex items-center space-x-4">
                          <div className="w-8 h-8 bg-gray-300 rounded"></div>
                          <div className="space-y-2">
                            <div className="h-4 bg-gray-300 rounded w-32"></div>
                            <div className="h-3 bg-gray-300 rounded w-48"></div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="h-6 bg-gray-300 rounded w-16"></div>
                          <div className="h-8 bg-gray-300 rounded w-12"></div>
                          <div className="h-8 bg-gray-300 rounded w-16"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Accommodations */}
                    {accommodations.slice(0, 2).map((accommodation) => (
                      <div key={`acc-${accommodation.id}`} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <div className="text-2xl">🏨</div>
                          <div>
                            <h5 className="font-medium text-gray-900">{accommodation.name}</h5>
                            <p className="text-sm text-gray-600">
                              Accommodation • {accommodation.is_active ? 'Active' : 'Inactive'} • 
                              {accommodation.currency_code} {accommodation.price_per_night}/night
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => toggleListingStatus(accommodation.id, 'accommodation', accommodation.is_active)}
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              accommodation.is_active 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {accommodation.is_active ? '✅ Active' : '❌ Inactive'}
                          </button>
                          <button 
                            onClick={() => handleEditListing(accommodation, 'accommodation')}
                            className="text-blue-600 hover:text-blue-500 px-2 py-1"
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteListing(accommodation.id, 'accommodation')}
                            className="text-red-600 hover:text-red-500 px-2 py-1"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* Guide Services */}
                    {guideServices.slice(0, 2).map((guide) => (
                      <div key={`guide-${guide.id}`} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <div className="text-2xl">🥾</div>
                          <div>
                            <h5 className="font-medium text-gray-900">{guide.guide_name}</h5>
                            <p className="text-sm text-gray-600">
                              Guide Service • {guide.is_active ? 'Active' : 'Inactive'} • 
                              {guide.currency_code} {guide.daily_rate}/day
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => toggleListingStatus(guide.id, 'guide', guide.is_active)}
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              guide.is_active 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {guide.is_active ? '✅ Active' : '❌ Inactive'}
                          </button>
                          <button 
                            onClick={() => handleEditListing(guide, 'guide')}
                            className="text-blue-600 hover:text-blue-500 px-2 py-1"
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteListing(guide.id, 'guide')}
                            className="text-red-600 hover:text-red-500 px-2 py-1"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* Local Services */}
                    {localServices.slice(0, 1).map((service) => (
                      <div key={`service-${service.id}`} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <div className="text-2xl">🎯</div>
                          <div>
                            <h5 className="font-medium text-gray-900">{service.name}</h5>
                            <p className="text-sm text-gray-600">
                              Local Service • {service.is_active ? 'Active' : 'Inactive'} • 
                              {service.currency_code} {service.base_price}/trip
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => toggleListingStatus(service.id, 'service', service.is_active)}
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              service.is_active 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {service.is_active ? '✅ Active' : '❌ Inactive'}
                          </button>
                          <button 
                            onClick={() => handleEditListing(service, 'service')}
                            className="text-blue-600 hover:text-blue-500 px-2 py-1"
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteListing(service.id, 'service')}
                            className="text-red-600 hover:text-red-500 px-2 py-1"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* Empty state */}
                    {accommodations.length === 0 && guideServices.length === 0 && localServices.length === 0 && (
                      <div className="text-center py-8">
                        <div className="text-4xl mb-2">📋</div>
                        <p className="text-gray-600">No listings yet. Create your first listing above!</p>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-6 text-center">
                  <button 
                    onClick={() => loadListings()}
                    className="text-blue-600 hover:text-blue-500 font-medium"
                  >
                    🔄 Refresh Listings
                  </button>
                </div>
              </div>
            </div>

            {/* Performance Analytics */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h4 className="text-lg font-semibold text-gray-900 mb-6">Performance Analytics</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-1">{stats?.total_bookings || 0}</div>
                  <div className="text-sm text-gray-600">Total Bookings</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-1">{stats?.average_rating?.toFixed(1) || '0.0'}</div>
                  <div className="text-sm text-gray-600">Avg Rating</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-1">{stats?.total_reviews || 0}</div>
                  <div className="text-sm text-gray-600">Total Reviews</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600 mb-1">
                    {stats?.recent_bookings_count || 0}
                  </div>
                  <div className="text-sm text-gray-600">This Month</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && provider && (
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Business Profile</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Business Name</label>
                <p className="text-gray-900">{provider.business_name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Owner Name</label>
                <p className="text-gray-900">{provider.owner_name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Business Type</label>
                <p className="text-gray-900">{provider.business_type}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <p className="text-gray-900">{provider.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <p className="text-gray-900">{provider.phone || 'Not provided'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                <p className="text-gray-900">{provider.website || 'Not provided'}</p>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <p className="text-gray-900">{provider.address || 'Not provided'}</p>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <p className="text-gray-900">{provider.description || 'No description provided'}</p>
              </div>
            </div>
            
            <div className="mt-6">
              <button className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200">
                Edit Profile
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && addModalType && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">
                  {editingItem ? 'Edit' : 'Add'} {addModalType === 'accommodation' ? 'Accommodation' : addModalType === 'service' ? 'Local Service' : 'Guide Service'}
                </h3>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setAddModalType(null);
                    setEditingItem(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-4">
                {addModalType === 'accommodation' && (
                  <AccommodationForm 
                    editData={editingItem}
                    onSave={async (data: any) => {
                      try {
                        const token = localStorage.getItem('adminToken');
                        if (!token) return;
                        
                        if (editingItem) {
                          await apiClient.updateAccommodation(token, editingItem.id, data);
                        } else {
                          await apiClient.createAccommodation(token, { ...data, provider_id: provider!.id });
                        }
                        
                        setShowAddModal(false);
                        setAddModalType(null);
                        setEditingItem(null);
                        await loadListings();
                        await loadDashboardData();
                      } catch (error) {
                        console.error('Failed to save accommodation:', error);
                        alert('Failed to save accommodation');
                      }
                    }}
                    onCancel={() => {
                      setShowAddModal(false);
                      setAddModalType(null);
                      setEditingItem(null);
                    }}
                  />
                )}
                
                {addModalType === 'service' && (
                  <LocalServiceForm 
                    editData={editingItem}
                    onSave={async (data: any) => {
                      try {
                        const token = localStorage.getItem('adminToken');
                        if (!token) return;
                        
                        if (editingItem) {
                          await apiClient.updateLocalService(token, editingItem.id, data);
                        } else {
                          await apiClient.createLocalService(token, { ...data, provider_id: provider!.id });
                        }
                        
                        setShowAddModal(false);
                        setAddModalType(null);
                        setEditingItem(null);
                        await loadListings();
                        await loadDashboardData();
                      } catch (error) {
                        console.error('Failed to save service:', error);
                        alert('Failed to save service');
                      }
                    }}
                    onCancel={() => {
                      setShowAddModal(false);
                      setAddModalType(null);
                      setEditingItem(null);
                    }}
                  />
                )}
                
                {addModalType === 'guide' && (
                  <GuideServiceForm 
                    editData={editingItem}
                    onSave={async (data: any) => {
                      try {
                        const token = localStorage.getItem('adminToken');
                        if (!token) return;
                        
                        if (editingItem) {
                          await apiClient.updateGuideService(token, editingItem.id, data);
                        } else {
                          await apiClient.createGuideService(token, { ...data, provider_id: provider!.id });
                        }
                        
                        setShowAddModal(false);
                        setAddModalType(null);
                        setEditingItem(null);
                        await loadListings();
                        await loadDashboardData();
                      } catch (error) {
                        console.error('Failed to save guide service:', error);
                        alert('Failed to save guide service');
                      }
                    }}
                    onCancel={() => {
                      setShowAddModal(false);
                      setAddModalType(null);
                      setEditingItem(null);
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Assistant Floating Button */}
      <button
        onClick={() => setShowAIAssistant(true)}
        className="fixed bottom-6 right-6 w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center group z-50 hover:scale-105"
        aria-label="Open Business Assistant"
      >
        <div className="text-lg font-bold mb-1 group-hover:scale-110 transition-transform">
          AI
        </div>
        <div className="text-xs font-medium opacity-90 group-hover:opacity-100 transition-opacity">
          Learn More
        </div>
      </button>

      {/* AI Assistant */}
      {showAIAssistant && provider && (
        <AdminDashboardAssistant
          providerName={provider.business_name}
          businessType={provider.business_type}
          stats={{
            totalBookings: stats?.total_bookings,
            revenue: stats?.total_bookings ? stats.total_bookings * 5000 : 0, // Estimated revenue
            activeListings: (stats?.total_accommodations || 0) + (stats?.total_services || 0) + (stats?.total_guides || 0),
            averageRating: stats?.average_rating
          }}
          onClose={() => setShowAIAssistant(false)}
        />
      )}
    </div>
  );
}

// Simple form components for demonstration - in a real app, these would be separate components
const AccommodationForm = ({ editData, onSave, onCancel }: any) => {
  const [formData, setFormData] = useState({
    name: editData?.name || '',
    short_description: editData?.short_description || '',
    price_per_night: editData?.price_per_night || '',
    max_guests: editData?.max_guests || '',
    room_type: editData?.room_type || 'Standard',
    currency_code: editData?.currency_code || 'NPR',
    is_active: editData?.is_active !== undefined ? editData.is_active : true
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Property Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          className="w-full p-3 border border-gray-300 rounded-lg"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          value={formData.short_description}
          onChange={(e) => setFormData({...formData, short_description: e.target.value})}
          className="w-full p-3 border border-gray-300 rounded-lg h-24"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Price per Night</label>
          <input
            type="number"
            value={formData.price_per_night}
            onChange={(e) => setFormData({...formData, price_per_night: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Max Guests</label>
          <input
            type="number"
            value={formData.max_guests}
            onChange={(e) => setFormData({...formData, max_guests: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>
      </div>
      <div className="flex space-x-4">
        <button type="submit" className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600">
          {editData ? 'Update' : 'Create'} Accommodation
        </button>
        <button type="button" onClick={onCancel} className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400">
          Cancel
        </button>
      </div>
    </form>
  );
};

const LocalServiceForm = ({ editData, onSave, onCancel }: any) => {
  const [formData, setFormData] = useState({
    name: editData?.name || '',
    short_description: editData?.short_description || '',
    base_price: editData?.base_price || '',
    service_type: editData?.service_type || 'Transport',
    currency_code: editData?.currency_code || 'NPR',
    is_active: editData?.is_active !== undefined ? editData.is_active : true
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Service Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          className="w-full p-3 border border-gray-300 rounded-lg"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          value={formData.short_description}
          onChange={(e) => setFormData({...formData, short_description: e.target.value})}
          className="w-full p-3 border border-gray-300 rounded-lg h-24"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Base Price</label>
          <input
            type="number"
            value={formData.base_price}
            onChange={(e) => setFormData({...formData, base_price: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Service Type</label>
          <select
            value={formData.service_type}
            onChange={(e) => setFormData({...formData, service_type: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg"
          >
            <option value="Transport">Transport</option>
            <option value="Food">Food & Dining</option>
            <option value="Equipment">Equipment Rental</option>
            <option value="Photography">Photography</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>
      <div className="flex space-x-4">
        <button type="submit" className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600">
          {editData ? 'Update' : 'Create'} Service
        </button>
        <button type="button" onClick={onCancel} className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400">
          Cancel
        </button>
      </div>
    </form>
  );
};

const GuideServiceForm = ({ editData, onSave, onCancel }: any) => {
  const [formData, setFormData] = useState({
    guide_name: editData?.guide_name || '',
    bio: editData?.bio || '',
    daily_rate: editData?.daily_rate || '',
    guide_type: editData?.guide_type || 'Trekking Guide',
    experience_years: editData?.experience_years || '',
    currency_code: editData?.currency_code || 'NPR',
    is_active: editData?.is_active !== undefined ? editData.is_active : true
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Guide Name</label>
        <input
          type="text"
          value={formData.guide_name}
          onChange={(e) => setFormData({...formData, guide_name: e.target.value})}
          className="w-full p-3 border border-gray-300 rounded-lg"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Bio</label>
        <textarea
          value={formData.bio}
          onChange={(e) => setFormData({...formData, bio: e.target.value})}
          className="w-full p-3 border border-gray-300 rounded-lg h-24"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Daily Rate</label>
          <input
            type="number"
            value={formData.daily_rate}
            onChange={(e) => setFormData({...formData, daily_rate: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Experience (Years)</label>
          <input
            type="number"
            value={formData.experience_years}
            onChange={(e) => setFormData({...formData, experience_years: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Guide Type</label>
        <select
          value={formData.guide_type}
          onChange={(e) => setFormData({...formData, guide_type: e.target.value})}
          className="w-full p-3 border border-gray-300 rounded-lg"
        >
          <option value="Trekking Guide">Trekking Guide</option>
          <option value="Cultural Guide">Cultural Guide</option>
          <option value="Wildlife Guide">Wildlife Guide</option>
          <option value="Mountain Guide">Mountain Guide</option>
          <option value="City Guide">City Guide</option>
          <option value="Adventure Guide">Adventure Guide</option>
        </select>
      </div>
      <div className="flex space-x-4">
        <button type="submit" className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600">
          {editData ? 'Update' : 'Create'} Guide Service
        </button>
        <button type="button" onClick={onCancel} className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400">
          Cancel
        </button>
      </div>
    </form>
  );
};

'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Header() {
  const { user, serviceProvider, logoutUser, logoutServiceProvider } = useAuth();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showProviderDropdown, setShowProviderDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const providerDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
      if (providerDropdownRef.current && !providerDropdownRef.current.contains(event.target as Node)) {
        setShowProviderDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">TT</span>
            </div>
            <span className="text-gray-900 font-bold text-2xl">Travel Tribe</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            <Link href="/search" className="text-gray-600 hover:text-orange-600 font-medium transition-colors flex items-center space-x-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span>Search</span>
            </Link>
            <Link href="/ai-guide" className="text-gray-600 hover:text-purple-600 font-medium transition-colors flex items-center space-x-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span> AI Guide</span>
            </Link>
            <Link href="/ai-video" className="text-gray-600 hover:text-red-600 font-medium transition-colors flex items-center space-x-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span> AI Video</span>
            </Link>
            <Link href="/places" className="text-gray-600 hover:text-blue-600 font-medium transition-colors flex items-center space-x-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Places</span>
            </Link>


            <span className="text-gray-300">|</span>
            <Link href="/accommodations" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              Stay
            </Link>
            <Link href="/services" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              Services
            </Link>
            <Link href="/guides" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
               Guides
            </Link>
          </div>

          {/* Authentication Section */}
          <div className="hidden md:flex items-center space-x-4">
            {/* User Authentication */}
            {user ? (
              <div ref={userDropdownRef} className="relative">
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-colors"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.firstName} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      getInitials(user.firstName, user.lastName)
                    )}
                  </div>
                  <span className="font-medium">{user.firstName}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setShowUserDropdown(false)}
                    >
                      My Profile
                    </Link>
                    <Link
                      href="/bookings"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setShowUserDropdown(false)}
                    >
                      My Bookings
                    </Link>
                    <Link
                      href="/favorites"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setShowUserDropdown(false)}
                    >
                      Favorites
                    </Link>
                    <div className="border-t border-gray-100 mt-1">
                      <button
                        onClick={() => {
                          logoutUser();
                          setShowUserDropdown(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 transition-colors"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/auth/login"
                  className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Separator */}
            <span className="text-gray-300">|</span>

            {/* Service Provider Authentication */}
            {serviceProvider ? (
              <div ref={providerDropdownRef} className="relative">
                <button
                  onClick={() => setShowProviderDropdown(!showProviderDropdown)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-colors"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                    {serviceProvider.avatar ? (
                      <img src={serviceProvider.avatar} alt={serviceProvider.businessName} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      serviceProvider.businessName.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="font-medium text-sm">{serviceProvider.businessName}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showProviderDropdown && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{serviceProvider.businessName}</p>
                      <p className="text-xs text-gray-500">{serviceProvider.businessType}</p>
                    </div>
                    <Link
                      href="/admin/dashboard"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setShowProviderDropdown(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/admin/dashboard?tab=listings"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setShowProviderDropdown(false)}
                    >
                      My Listings
                    </Link>
                    <Link
                      href="/admin/dashboard?tab=bookings"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setShowProviderDropdown(false)}
                    >
                      Bookings
                    </Link>
                    <Link
                      href="/admin/dashboard?tab=analytics"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setShowProviderDropdown(false)}
                    >
                      Analytics
                    </Link>
                    <div className="border-t border-gray-100 mt-1">
                      <button
                        onClick={() => {
                          logoutServiceProvider();
                          setShowProviderDropdown(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 transition-colors"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/admin/signup"
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
              >
                List Business
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 p-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {showMobileMenu ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="space-y-3">
              {/* Navigation Links */}
              <Link href="/search" className="block text-gray-600 hover:text-gray-900 font-medium py-2">
                 Search
              </Link>
              <Link href="/ai-guide" className="block text-gray-600 hover:text-gray-900 font-medium py-2">
                 AI Guide
              </Link>
              <Link href="/ai-video" className="block text-gray-600 hover:text-gray-900 font-medium py-2">
                AI Video
              </Link>
              <Link href="/places" className="block text-gray-600 hover:text-gray-900 font-medium py-2">
                 Places
              </Link>
             
              <Link href="/accommodations" className="block text-gray-600 hover:text-gray-900 font-medium py-2">
                 Accommodations
              </Link>
              <Link href="/services" className="block text-gray-600 hover:text-gray-900 font-medium py-2">
                 Services
              </Link>
              <Link href="/guides" className="block text-gray-600 hover:text-gray-900 font-medium py-2">
                 Guides
              </Link>

              {/* Authentication Section */}
              <div className="border-t border-gray-200 pt-4 mt-4">
                {user ? (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3 py-2">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.firstName} className="w-full h-full rounded-full object-cover" />
                        ) : (
                          getInitials(user.firstName, user.lastName)
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    <Link href="/profile" className="block text-gray-600 hover:text-gray-900 py-2">
                      My Profile
                    </Link>
                    <Link href="/bookings" className="block text-gray-600 hover:text-gray-900 py-2">
                      My Bookings
                    </Link>
                    <Link href="/favorites" className="block text-gray-600 hover:text-gray-900 py-2">
                      Favorites
                    </Link>
                    <button
                      onClick={logoutUser}
                      className="block text-red-600 hover:text-red-700 py-2 w-full text-left"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Link
                      href="/auth/login"
                      className="block text-gray-600 hover:text-gray-900 font-medium py-2"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/auth/signup"
                      className="block bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg font-medium text-center"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}

                {/* Service Provider Section */}
                <div className="border-t border-gray-200 pt-4 mt-4">
                  {serviceProvider ? (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3 py-2">
                        <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-medium">
                          {serviceProvider.avatar ? (
                            <img src={serviceProvider.avatar} alt={serviceProvider.businessName} className="w-full h-full rounded-full object-cover" />
                          ) : (
                            serviceProvider.businessName.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{serviceProvider.businessName}</p>
                          <p className="text-sm text-gray-500">{serviceProvider.businessType}</p>
                        </div>
                      </div>
                      <Link href="/admin/dashboard" className="block text-gray-600 hover:text-gray-900 py-2">
                        Dashboard
                      </Link>
                      <Link href="/admin/dashboard?tab=listings" className="block text-gray-600 hover:text-gray-900 py-2">
                        My Listings
                      </Link>
                      <Link href="/admin/dashboard?tab=bookings" className="block text-gray-600 hover:text-gray-900 py-2">
                        Bookings
                      </Link>
                      <button
                        onClick={logoutServiceProvider}
                        className="block text-red-600 hover:text-red-700 py-2 w-full text-left"
                      >
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <Link
                      href="/admin/signup"
                      className="block bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium text-center"
                    >
                      List Your Business
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

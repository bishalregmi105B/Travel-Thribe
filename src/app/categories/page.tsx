'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlaceCategory } from "../../lib/types";
import { apiClient } from "../../lib/api";
import Header from "../../components/Header";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<PlaceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        const categoriesResponse = await apiClient.getCategories();
        setCategories(Array.isArray(categoriesResponse) ? categoriesResponse : []);
      } catch (error) {
        console.error('Failed to load categories:', error);
        setError(error instanceof Error ? error.message : 'Failed to load categories');
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Hero Section */}
      <section className="relative bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center shadow-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <span className="text-orange-600 font-semibold text-lg">Explore by Category</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6 tracking-tight">
              Discover Nepal by<br />
              <span className="text-orange-500">Category</span>
            </h1>
            <p className="text-lg lg:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto px-4">
              Explore Nepal&apos;s diverse attractions organized by categories to find exactly what you&apos;re looking for
            </p>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 lg:mb-16">
            <p className="text-orange-500 font-semibold text-sm uppercase tracking-wide mb-3">CATEGORIES</p>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4 tracking-tight">Browse by Interest</h2>
            <p className="text-gray-600 text-lg leading-relaxed max-w-3xl mx-auto px-4">
              From ancient temples to mountain peaks, cultural sites to adventure activities - find places that match your interests
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.map((category, index) => {
              return (
                <Link 
                  key={category.id} 
                  href={`/${category.slug}`} 
                  className="bg-white rounded-2xl border border-gray-200 hover:border-gray-300 p-6 text-center group cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[280px]"
                >
                  {/* Icon Section */}
                  <div className="flex-shrink-0">
                    <div className={`w-20 h-20 rounded-xl mx-auto mb-4 flex items-center justify-center hover:bg-gray-200 transition-all duration-300 group-hover:scale-110 p-2`}>
                      <div className={`text-gray-700 group-hover:text-gray-900 flex items-center justify-center text-lg font-bold transition-colors text-center leading-tight`}>
                        {category.icon || '🏛️'}
                      </div>
                    </div>
                  </div>
                  
                  {/* Content Section */}
                  <div className="flex-grow flex flex-col justify-center">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-gray-800 transition-colors leading-tight">
                      {category.name}
                    </h3>
                    <p className="text-sm text-gray-600 group-hover:text-gray-700 transition-colors leading-relaxed line-clamp-3 px-2">
                      {category.description || `Discover amazing ${category.name.toLowerCase()} destinations in Nepal`}
                    </p>
                  </div>
                  
                  {/* Footer Section */}
                  <div className="flex-shrink-0 mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-center space-x-2 text-sm">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className={`text-gray-600 group-hover:text-gray-800 group-hover:font-semibold font-medium transition-all`}>
                        {category.places_count || 0} places
                      </span>
                    </div>
                    
                    <div className="mt-3 inline-flex items-center text-gray-500 text-sm font-medium group-hover:text-gray-700 group-hover:font-semibold opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <span>Explore Category</span>
                      <svg className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              );
            })}
            
            {loading && categories.length === 0 && (
              [...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6 text-center animate-pulse flex flex-col justify-between min-h-[280px]">
                  {/* Icon skeleton */}
                  <div className="flex-shrink-0">
                    <div className="w-20 h-20 bg-gray-200 rounded-xl mx-auto mb-4"></div>
                  </div>
                  
                  {/* Content skeleton */}
                  <div className="flex-grow flex flex-col justify-center">
                    <div className="h-5 bg-gray-200 rounded mb-2 w-3/4 mx-auto"></div>
                    <div className="h-4 bg-gray-200 rounded mb-1 w-5/6 mx-auto"></div>
                    <div className="h-4 bg-gray-200 rounded w-4/5 mx-auto"></div>
                  </div>
                  
                  {/* Footer skeleton */}
                  <div className="flex-shrink-0 mt-4 pt-3 border-t border-gray-100">
                    <div className="h-4 bg-gray-200 rounded w-16 mx-auto"></div>
                  </div>
                </div>
              ))
            )}
          </div>

          {categories.length === 0 && !loading && (
            <div className="text-center py-16 lg:py-20">
              <div className="text-6xl lg:text-7xl mb-6">📂</div>
              <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 tracking-tight">No Categories Found</h3>
              <p className="text-gray-600 text-lg leading-relaxed mb-8 max-w-2xl mx-auto px-4">
                Categories will appear here once they are added to the system.
              </p>
              <Link
                href="/"
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold inline-block transition-all duration-200 hover:scale-105"
              >
                Back to Home
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 tracking-tight">
            Can&apos;t Find What You&apos;re Looking For?
          </h2>
          <p className="text-lg lg:text-xl text-gray-600 leading-relaxed mb-8 max-w-3xl mx-auto px-4">
            Try our AI-powered guide for personalized recommendations based on your preferences
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/ai-guide"
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-3 rounded-lg font-semibold inline-flex items-center justify-center transition-all duration-200 hover:scale-105 shadow-lg"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Try AI Guide
            </Link>
            <Link
              href="/search"
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold inline-flex items-center justify-center transition-all duration-200 hover:scale-105 shadow-lg"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Advanced Search
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

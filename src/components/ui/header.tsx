"use client";

import { Search, Bell, Heart, BookOpen, ChevronDown, Menu } from 'lucide-react';
import Link from 'next/link';
// import { ThemeToggle } from '../theme/theme-toggle';
import { useState, useEffect } from 'react';
import { categoriesApi } from '@/lib/api';

interface Category {
  id: number;
  name: string;
  slug: string;
  level?: string;
  description?: string;
  course_count: number; // Changed from optional to required with proper initialization below
}

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [courseCategories, setCourseCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        // First try to get categories with counts
        try {
          const categories = await categoriesApi.getAll({ with_counts: true });
          // Make sure we have the right structure
          const categoriesWithCounts = categories.map((cat: Category) => ({
            ...cat,
            course_count: cat.course_count || 0
          }));
          
          // Filter and sort by course count - we've ensured course_count is defined above
          const filteredCategories = categoriesWithCounts
            .filter((cat: Category) => cat.course_count > 0)
            .sort((a: Category, b: Category) => b.course_count - a.course_count)
            .slice(0, 7);
          
          if (filteredCategories.length > 0) {
            setCourseCategories(filteredCategories);
            setLoading(false);
            return;
          }
        } catch (countError) {
          console.warn('Could not fetch with counts, falling back to regular categories', countError);
        }
        
        // Fallback to regular categories if the above fails
        const response = await categoriesApi.getAll();
        
        // Ensure the response is properly formatted with required course_count
        const allCategories = (Array.isArray(response) ? response : []).map((cat: any) => ({
          ...cat,
          course_count: cat.course_count || 0  // Ensure course_count is always defined
        })) as Category[];
        
        // Take up to 7 categories
        setCourseCategories(allCategories.slice(0, 7));
        setLoading(false);
      } catch (error) {
        console.error('Error fetching categories:', error);
        // Set to empty array and stop loading
        setCourseCategories([]);
        setLoading(false);
      }
    };
    
    fetchCategories();
  }, []);

  return (
    <header className="bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 transition-all">
      {/* Top navigation bar */}
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center">
              <span className="text-xl font-bold text-primary-600 dark:text-primary-400">Ashlya Academy</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-6">
            <Link href="/" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-2 py-1 text-sm font-medium transition-colors">
              Home
            </Link>
            <div className="relative group">
              <button className="flex items-center text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-2 py-1 text-sm font-medium transition-colors">
                All Courses <ChevronDown className="ml-1 h-4 w-4" />
              </button>
              <div className="absolute left-0 mt-2 w-64 bg-white dark:bg-gray-900 shadow-lg rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 border dark:border-gray-700">
                <div className="p-2">
                  {loading ? (
                    <div className="flex items-center justify-center p-4">
                      <div className="animate-pulse text-sm text-gray-500 dark:text-gray-400">Loading categories...</div>
                    </div>
                  ) : courseCategories.length > 0 ? (
                    courseCategories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/courses?category_id=${category.id}`}
                        className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                      >
                        {category.name}
                      </Link>
                    ))
                  ) : (
                    <div className="p-4 text-sm text-gray-500 dark:text-gray-400">No categories found</div>
                  )}
                </div>
              </div>
            </div>
            <Link href="/marketplace" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-2 py-1 text-sm font-medium transition-colors">
              Browse All
            </Link>
            <Link href="/notes" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-2 py-1 text-sm font-medium transition-colors">
              Notes
            </Link>
            <Link href="/about-us" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-2 py-1 text-sm font-medium transition-colors">
              About Us
            </Link>
            <Link href="/contact-us" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-2 py-1 text-sm font-medium transition-colors">
              Contact
            </Link>
          </nav>

          {/* Right side - Search, Actions, Profile */}
          <div className="flex items-center gap-4">
            <div className="hidden md:block relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search className="w-4 h-4 text-gray-400 dark:text-gray-500" />
              </div>
              <input
                type="search"
                className="block w-full p-2 pl-10 text-sm text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                placeholder="Search your course here..."
              />
            </div>

            {/* <ThemeToggle /> */}
            
            <div className="hidden md:flex items-center gap-2">
              <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative">
                <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <Heart className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
              <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <BookOpen className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            
            <div className="flex items-center gap-3">
              <Link href="/login" className="hidden md:block text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                Log in
              </Link>
              <Link 
                href="/signup" 
                className="hidden md:block rounded-full bg-primary-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 transition-colors"
              >
                Register
              </Link>
              
              {/* Mobile menu button */}
              <button
                type="button"
                className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden">
          <div className="space-y-1 px-4 py-2 border-t border-gray-200 dark:border-gray-800">
            <Link 
              href="/" 
              className="block px-3 py-2 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link 
              href="/marketplace" 
              className="block px-3 py-2 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              All Courses
            </Link>
            <Link 
              href="/notes" 
              className="block px-3 py-2 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Notes
            </Link>
            <Link 
              href="/about-us" 
              className="block px-3 py-2 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              About Us
            </Link>
            <Link 
              href="/contact-us" 
              className="block px-3 py-2 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact
            </Link>
            <div className="pt-4 pb-2 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <Link 
                  href="/login" 
                  className="block px-3 py-2 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Log in
                </Link>
                <Link 
                  href="/signup" 
                  className="block px-3 py-2 text-base font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-md transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Register
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import CategoryPageLayout from "../../components/CategoryPageLayout";
import { apiClient } from "../../lib/api";
import { PlaceCategory, Place } from "../../lib/types";
import { useState, useEffect } from "react";
import CategoryAssistant from "@/components/ai/adapters/tourism/CategoryAssistant";

export default function DynamicCategoryPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  
  const [category, setCategory] = useState<PlaceCategory | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    if (!slug) return;

    const loadData = async () => {
      try {
        setLoading(true);
        
        // Get the category by slug
        const categoriesResponse = await apiClient.getCategories();
        const foundCategory = categoriesResponse.find(cat => 
          cat.slug === slug || 
          cat.slug === slug.toLowerCase() ||
          cat.name.toLowerCase().replace(/\s+/g, '-') === slug
        );
        
        if (!foundCategory) {
          throw new Error(`Category '${slug}' not found`);
        }
        
        setCategory(foundCategory);
        
        // Get places for this category
        const placesResponse = await apiClient.getPlaces({
          category_id: foundCategory.id,
          per_page: 50,
          sort: 'popularity'
        });
        
        setPlaces(placesResponse.places);
        
      } catch (error) {
        console.error(`Failed to load ${slug} data:`, error);
        setError(error instanceof Error ? error.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [slug]);

  // Generate category-specific content based on slug
  const getCategorySpecificContent = () => {
    if (!category) return null;

    const categoryName = category.name.toLowerCase();
    const categorySlug = category.slug.toLowerCase();

    // Adventure category content
    if (categorySlug.includes('adventure') || categoryName.includes('adventure')) {
      return (
        <div className="bg-white">
          {/* Adventure Categories Section */}
          <section className="py-20 bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <div className="inline-flex items-center px-4 py-2 bg-orange-100 rounded-full text-orange-700 font-medium mb-4">
                  🏔️ Adventure Categories
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Adrenaline-Pumping Experiences</h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                  From sky-high paragliding to heart-pounding bungee jumps, discover your next adrenaline rush in Nepal's adventure playground where every moment becomes an unforgettable memory.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {/* Paragliding Card */}
                <Link href="/search?activity=paragliding" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-48 bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600">
                    <img 
                      src="https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=400&h=300&fit=crop&auto=format" 
                      alt="Paragliding in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center">
                      <span className="text-6xl">🪂</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Popular</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                      <span className="text-orange-600 text-sm font-medium uppercase tracking-wider">Sky Adventure</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">Paragliding</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Soar above the majestic valleys with breathtaking Himalayan mountain views and experience the ultimate freedom of flight.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        30-45 min
                      </div>
                      <div className="text-orange-600 font-semibold">From $80</div>
                    </div>
                  </div>
                </Link>

                {/* Bungee Jumping Card */}
                <Link href="/search?activity=bungee-jumping" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-48 bg-gradient-to-br from-red-400 via-red-500 to-red-600">
                    <img 
                      src="https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=400&h=300&fit=crop&auto=format" 
                      alt="Bungee Jumping in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-red-400 via-red-500 to-red-600 flex items-center justify-center">
                      <span className="text-6xl">🏔️</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Extreme</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                      <span className="text-red-600 text-sm font-medium uppercase tracking-wider">Extreme Sports</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-red-600 transition-colors">Bungee Jumping</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Take the ultimate leap of faith from stunning heights and feel the rush of adrenaline like never before.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        5-10 min
                      </div>
                      <div className="text-red-600 font-semibold">From $120</div>
                    </div>
                  </div>
                </Link>

                {/* White Water Rafting Card */}
                <Link href="/search?activity=white-water-rafting" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-48 bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600">
                    <img 
                      src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop&auto=format" 
                      alt="White Water Rafting in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center">
                      <span className="text-6xl">🚣</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Adventure</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                      <span className="text-blue-600 text-sm font-medium uppercase tracking-wider">Water Sports</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">White Water Rafting</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Navigate thrilling rapids through scenic gorges and experience the power of Nepal's rushing rivers.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        2-6 hours
                      </div>
                      <div className="text-blue-600 font-semibold">From $60</div>
                    </div>
                  </div>
                </Link>

                {/* Rock Climbing Card */}
                <Link href="/search?activity=rock-climbing" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-48 bg-gradient-to-br from-gray-600 via-gray-700 to-gray-800">
                    <img 
                      src="https://images.unsplash.com/photo-1522163182402-834f871fd851?w=400&h=300&fit=crop&auto=format" 
                      alt="Rock Climbing in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-gray-600 via-gray-700 to-gray-800 flex items-center justify-center">
                      <span className="text-6xl">🧗</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-gray-600 text-white px-3 py-1 rounded-full text-sm font-semibold">Challenge</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-gray-600 rounded-full mr-2"></div>
                      <span className="text-gray-600 text-sm font-medium uppercase tracking-wider">Rock Sports</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-gray-700 transition-colors">Rock Climbing</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Conquer vertical challenges in stunning mountain locations and test your limits against nature's walls.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                        </svg>
                        3-8 hours
                      </div>
                      <div className="text-gray-700 font-semibold">From $90</div>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Call to Action */}
              <div className="text-center mt-16">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready for Your Adventure?</h3>
                  <p className="text-gray-600 mb-6">Book your thrilling experience with certified guides and world-class safety equipment.</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button 
                      onClick={() => setShowBookingModal(true)}
                      className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-3 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transform hover:scale-105 transition-all duration-200 shadow-lg"
                    >
                      Book Adventure Package
                    </button>
                    <Link
                      href={`/search?category=${category?.slug}&type=adventure`}
                      className="border-2 border-orange-500 text-orange-600 px-8 py-3 rounded-xl font-semibold hover:bg-orange-50 transition-all duration-200 text-center"
                    >
                      View All Activities
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Safety Standards Section */}
          <section className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-6">Safety Standards</h2>
                  <p className="text-gray-600 mb-8">
                    All our adventure activities follow international safety standards with certified equipment and experienced guides.
                  </p>
                  
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Certified Equipment</h3>
                        <p className="text-gray-600 text-sm">All safety gear is regularly inspected and certified</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Expert Guides</h3>
                        <p className="text-gray-600 text-sm">Experienced professionals with extensive training</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Insurance Coverage</h3>
                        <p className="text-gray-600 text-sm">Comprehensive insurance for all activities</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Medical Support</h3>
                        <p className="text-gray-600 text-sm">First aid and emergency medical assistance available</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <div className="aspect-square bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl"></div>
                  <div className="absolute inset-0 bg-black bg-opacity-20 rounded-2xl flex items-center justify-center">
                    <div className="text-white text-center">
                      <div className="text-6xl mb-4">🛡️</div>
                      <div className="text-xl font-semibold">Safety First</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      );
    }

    // Culture category content
    if (categorySlug.includes('culture') || categoryName.includes('culture')) {
      return (
        <div className="bg-white">
          <section className="py-20 bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <div className="inline-flex items-center px-4 py-2 bg-purple-100 rounded-full text-purple-700 font-medium mb-4">
                  🏛️ Cultural Heritage
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Immerse in Living Culture</h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                  Explore Nepal's rich cultural tapestry through ancient temples, traditional festivals, and living heritage sites that have preserved centuries of history and wisdom.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Ancient Temples Card */}
                <Link href="/search?type=temples" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-56 bg-gradient-to-br from-amber-400 via-orange-500 to-red-600">
                    <img 
                      src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=400&h=350&fit=crop&auto=format" 
                      alt="Ancient Temples in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 flex items-center justify-center">
                      <span className="text-6xl">🏛️</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-25 group-hover:bg-opacity-35 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-semibold">UNESCO</span>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-sm opacity-90">World Heritage Sites</div>
                      <div className="text-lg font-semibold">7 Sites Available</div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                      <span className="text-orange-600 text-sm font-medium uppercase tracking-wider">Sacred Sites</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">Ancient Temples</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Discover UNESCO World Heritage Sites with centuries of history, intricate architecture, and spiritual significance.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m2 0v-3.28a1 1 0 011.684-.949l1.316 1.317c.08.08.18.123.29.123s.21-.043.29-.123l1.316-1.317a1 1 0 011.684.95V21m-9 0h4.5" />
                        </svg>
                        Half/Full Day
                      </div>
                      <div className="text-orange-600 font-semibold">From $25</div>
                    </div>
                  </div>
                </Link>

                {/* Traditional Arts Card */}
                <Link href="/search?type=traditional-arts" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-56 bg-gradient-to-br from-purple-400 via-pink-500 to-red-500">
                    <img 
                      src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=350&fit=crop&auto=format" 
                      alt="Traditional Arts in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center">
                      <span className="text-6xl">🎭</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-25 group-hover:bg-opacity-35 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Authentic</span>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-sm opacity-90">Master Craftsmen</div>
                      <div className="text-lg font-semibold">Live Workshops</div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                      <span className="text-purple-600 text-sm font-medium uppercase tracking-wider">Handicrafts</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">Traditional Arts</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Experience authentic local crafts, music, and dance traditions passed down through generations of artisans.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364-.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        2-4 hours
                      </div>
                      <div className="text-purple-600 font-semibold">From $35</div>
                    </div>
                  </div>
                </Link>

                {/* Festivals Card */}
                <Link href="/search?type=festivals" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-56 bg-gradient-to-br from-rose-400 via-pink-500 to-purple-600">
                    <img 
                      src="https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=400&h=350&fit=crop&auto=format" 
                      alt="Festivals in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-rose-400 via-pink-500 to-purple-600 flex items-center justify-center">
                      <span className="text-6xl">🎪</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-25 group-hover:bg-opacity-35 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-pink-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Seasonal</span>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-sm opacity-90">Year-round Celebrations</div>
                      <div className="text-lg font-semibold">50+ Festivals</div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-pink-500 rounded-full mr-2"></div>
                      <span className="text-pink-600 text-sm font-medium uppercase tracking-wider">Celebrations</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-pink-600 transition-colors">Cultural Festivals</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Join colorful celebrations throughout the year and witness the vibrant traditions that bring communities together.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Multi-day events
                      </div>
                      <div className="text-pink-600 font-semibold">From $15</div>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Cultural Highlights */}
              <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mr-4">
                      <span className="text-2xl">📿</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Spiritual Experiences</h3>
                      <p className="text-gray-600">Connect with ancient wisdom</p>
                    </div>
                  </div>
                  <p className="text-gray-600 leading-relaxed">
                    Participate in meditation sessions, prayer ceremonies, and spiritual retreats at sacred sites that have been centers of devotion for millennia.
                  </p>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mr-4">
                      <span className="text-2xl">🎨</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Artisan Workshops</h3>
                      <p className="text-gray-600">Learn traditional crafts</p>
                    </div>
                  </div>
                  <p className="text-gray-600 leading-relaxed">
                    Master traditional techniques in pottery, wood carving, thangka painting, and metalwork from skilled artisans who continue family traditions.
                  </p>
                </div>
              </div>

              {/* Call to Action */}
              <div className="text-center mt-16">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Discover Nepal's Cultural Soul</h3>
                  <p className="text-gray-600 mb-6">Immerse yourself in traditions that have shaped this mystical land for thousands of years.</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button 
                      onClick={() => setShowBookingModal(true)}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-200 shadow-lg"
                    >
                      Book Cultural Tour
                    </button>
                    <Link
                      href={`/search?category=${category?.slug}&type=heritage`}
                      className="border-2 border-purple-500 text-purple-600 px-8 py-3 rounded-xl font-semibold hover:bg-purple-50 transition-all duration-200 text-center"
                    >
                      View Heritage Sites
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      );
    }

    // Mountain category content
    if (categorySlug.includes('mountain') || categoryName.includes('mountain')) {
      return (
        <div className="bg-white">
          <section className="py-20 bg-gradient-to-br from-blue-50 via-indigo-50 to-slate-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <div className="inline-flex items-center px-4 py-2 bg-blue-100 rounded-full text-blue-700 font-medium mb-4">
                  🏔️ Mountain Adventures
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Conquer the Himalayas</h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                  Discover the world's highest peaks and pristine mountain landscapes in the heart of the Himalayas, where every step brings you closer to the roof of the world.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Trekking Card */}
                <Link href="/search?type=trekking" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-56 bg-gradient-to-br from-emerald-400 via-blue-500 to-indigo-600">
                    <img 
                      src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=350&fit=crop&auto=format" 
                      alt="Mountain Trekking in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-emerald-400 via-blue-500 to-indigo-600 flex items-center justify-center">
                      <span className="text-6xl">🏔️</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-25 group-hover:bg-opacity-35 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Classic</span>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-sm opacity-90">Famous Routes</div>
                      <div className="text-lg font-semibold">EBC • ABC • Annapurna</div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                      <span className="text-green-600 text-sm font-medium uppercase tracking-wider">Trekking</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-green-600 transition-colors">Epic Mountain Trails</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Epic trails through the world's highest mountains with breathtaking views of Everest, Annapurna, and other iconic peaks.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        5-21 days
                      </div>
                      <div className="text-green-600 font-semibold">From $800</div>
                    </div>
                  </div>
                </Link>

                {/* Mountaineering Card */}
                <Link href="/search?type=mountaineering" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-56 bg-gradient-to-br from-slate-500 via-gray-600 to-slate-700">
                    <img 
                      src="https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=400&h=350&fit=crop&auto=format" 
                      alt="Mountaineering in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-slate-500 via-gray-600 to-slate-700 flex items-center justify-center">
                      <span className="text-6xl">⛰️</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-25 group-hover:bg-opacity-35 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-slate-600 text-white px-3 py-1 rounded-full text-sm font-semibold">Expert</span>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-sm opacity-90">Technical Climbs</div>
                      <div className="text-lg font-semibold">6000m+ Peaks</div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-slate-600 rounded-full mr-2"></div>
                      <span className="text-slate-600 text-sm font-medium uppercase tracking-wider">Expedition</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-slate-600 transition-colors">Peak Mountaineering</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Challenge yourself on iconic peaks with technical climbing routes and experience the ultimate test of endurance and skill.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        15-45 days
                      </div>
                      <div className="text-slate-600 font-semibold">From $3,500</div>
                    </div>
                  </div>
                </Link>

                {/* Photography Card */}
                <Link href="/search?type=photography" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-56 bg-gradient-to-br from-amber-400 via-orange-500 to-red-500">
                    <img 
                      src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=350&fit=crop&auto=format" 
                      alt="Mountain Photography in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 flex items-center justify-center">
                      <span className="text-6xl">📸</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-25 group-hover:bg-opacity-35 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Creative</span>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-sm opacity-90">Photo Tours</div>
                      <div className="text-lg font-semibold">Sunrise • Sunset</div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                      <span className="text-orange-600 text-sm font-medium uppercase tracking-wider">Photography</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">Mountain Photography</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Capture breathtaking mountain vistas with professional guidance and learn techniques for stunning landscape photography.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        3-10 days
                      </div>
                      <div className="text-orange-600 font-semibold">From $450</div>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Mountain Stats */}
              <div className="mt-16 bg-white rounded-2xl shadow-lg p-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
                  <div>
                    <div className="text-3xl font-bold text-blue-600 mb-2">8,848m</div>
                    <div className="text-gray-600">Mt. Everest Height</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-green-600 mb-2">1,310+</div>
                    <div className="text-gray-600">Peaks Above 6000m</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-orange-600 mb-2">8</div>
                    <div className="text-gray-600">8000m+ Peaks</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-purple-600 mb-2">12</div>
                    <div className="text-gray-600">Major Trekking Routes</div>
                  </div>
                </div>
              </div>

              {/* Call to Action */}
              <div className="text-center mt-16">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready to Reach New Heights?</h3>
                  <p className="text-gray-600 mb-6">Join us for an unforgettable journey to the world's most spectacular mountain landscapes.</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button 
                      onClick={() => router.push('/guides?specialization=trekking')}
                      className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-8 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-indigo-600 transform hover:scale-105 transition-all duration-200 shadow-lg"
                    >
                      Plan My Trek
                    </button>
                    <Link
                      href={`/places?category=${category?.slug}&type=trekking`}
                      className="border-2 border-blue-500 text-blue-600 px-8 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-all duration-200 text-center"
                    >
                      View All Routes
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      );
    }

    // Wildlife category content
    if (categorySlug.includes('wildlife') || categoryName.includes('wildlife')) {
      return (
        <div className="bg-white">
          <section className="py-20 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <div className="inline-flex items-center px-4 py-2 bg-green-100 rounded-full text-green-700 font-medium mb-4">
                  🦌 Wildlife Encounters
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Discover Incredible Biodiversity</h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                  Experience Nepal's incredible biodiversity in pristine national parks and conservation areas, where rare wildlife thrives in their natural sanctuary.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Tiger Safari Card */}
                <Link href="/search?type=tiger-safari" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-56 bg-gradient-to-br from-orange-400 via-red-500 to-yellow-600">
                    <img 
                      src="https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=400&h=350&fit=crop&auto=format" 
                      alt="Tiger Safari in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-orange-400 via-red-500 to-yellow-600 flex items-center justify-center">
                      <span className="text-6xl">🐅</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-25 group-hover:bg-opacity-35 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Rare</span>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-sm opacity-90">Royal Bengal Tigers</div>
                      <div className="text-lg font-semibold">Chitwan • Bardia</div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                      <span className="text-orange-600 text-sm font-medium uppercase tracking-wider">Big Cats</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">Tiger Safari Adventure</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Spot Royal Bengal Tigers in their natural habitat during thrilling jungle safaris in world-renowned national parks.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        2-5 days
                      </div>
                      <div className="text-orange-600 font-semibold">From $180</div>
                    </div>
                  </div>
                </Link>

                {/* Rhino Watching Card */}
                <Link href="/search?type=rhino-watching" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-56 bg-gradient-to-br from-gray-500 via-gray-600 to-slate-700">
                    <img 
                      src="https://images.unsplash.com/photo-1551969014-7d2c4cddf0b6?w=400&h=350&fit=crop&auto=format" 
                      alt="Rhino Watching in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-gray-500 via-gray-600 to-slate-700 flex items-center justify-center">
                      <span className="text-6xl">🦏</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-25 group-hover:bg-opacity-35 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-gray-600 text-white px-3 py-1 rounded-full text-sm font-semibold">Protected</span>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-sm opacity-90">One-horned Rhinos</div>
                      <div className="text-lg font-semibold">Close Encounters</div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-gray-600 rounded-full mr-2"></div>
                      <span className="text-gray-600 text-sm font-medium uppercase tracking-wider">Megafauna</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-gray-600 transition-colors">Rhino Conservation Tour</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Encounter the magnificent one-horned rhinoceros up close and learn about successful conservation efforts.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364-.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        1-3 days
                      </div>
                      <div className="text-gray-600 font-semibold">From $120</div>
                    </div>
                  </div>
                </Link>

                {/* Bird Watching Card */}
                <Link href="/search?type=bird-watching" className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative h-56 bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600">
                    <img 
                      src="https://images.unsplash.com/photo-1444464666168-49d633b86797?w=400&h=350&fit=crop&auto=format" 
                      alt="Bird Watching in Nepal" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/400/300?random=${Math.random()}`;
                      }}
                    />
                    <div className="hidden absolute inset-0 bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 flex items-center justify-center">
                      <span className="text-6xl">🦅</span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-25 group-hover:bg-opacity-35 transition-all duration-300"></div>
                    <div className="absolute top-4 right-4">
                      <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Diverse</span>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-sm opacity-90">Avian Paradise</div>
                      <div className="text-lg font-semibold">900+ Species</div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                      <span className="text-blue-600 text-sm font-medium uppercase tracking-wider">Birding</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">Birding Expeditions</h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">Discover over 900 bird species across diverse ecosystems from lowland forests to high-altitude environments.</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Half/Full Day
                      </div>
                      <div className="text-blue-600 font-semibold">From $75</div>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Wildlife Stats */}
              <div className="mt-16 bg-white rounded-2xl shadow-lg p-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
                  <div>
                    <div className="text-3xl font-bold text-green-600 mb-2">20</div>
                    <div className="text-gray-600">National Parks</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-orange-600 mb-2">900+</div>
                    <div className="text-gray-600">Bird Species</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-blue-600 mb-2">208</div>
                    <div className="text-gray-600">Mammal Species</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-purple-600 mb-2">23%</div>
                    <div className="text-gray-600">Protected Land</div>
                  </div>
                </div>
              </div>

              {/* Conservation Message */}
              <div className="mt-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-8 text-white text-center">
                <div className="max-w-3xl mx-auto">
                  <h3 className="text-2xl font-bold mb-4">Supporting Conservation Through Tourism</h3>
                  <p className="text-lg leading-relaxed opacity-90 mb-6">
                    Your visit directly contributes to wildlife conservation efforts and supports local communities in protecting Nepal's precious biodiversity for future generations.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button 
                      onClick={() => router.push('/guides?specialization=wildlife')}
                      className="bg-white text-green-600 px-8 py-3 rounded-xl font-semibold hover:bg-gray-100 transform hover:scale-105 transition-all duration-200 shadow-lg"
                    >
                      Plan Wildlife Tour
                    </button>
                    <Link
                      href={`/places?category=${category?.slug}&type=conservation`}
                      className="border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white hover:text-green-600 transition-all duration-200 text-center"
                    >
                      Learn About Conservation
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      );
    }

    // Default generic content for other categories
    return (
      <div className="bg-white">
        <section className="py-20 bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center px-4 py-2 bg-orange-100 rounded-full text-orange-700 font-medium mb-4">
                {category.icon || '📍'} {category.name}
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Explore {category.name}</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                {category.description || `Discover amazing ${category.name.toLowerCase()} destinations in Nepal and create unforgettable memories in this incredible region.`}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                <div className="relative h-48 bg-gradient-to-br from-orange-400 via-red-500 to-pink-500">
                  <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-6xl">{category.icon || '📍'}</span>
                  </div>
                  <div className="absolute top-4 right-4">
                    <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Featured</span>
                  </div>
                </div>
                <div className="p-6 text-center">
                  <div className="flex items-center justify-center mb-3">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                    <span className="text-orange-600 text-sm font-medium uppercase tracking-wider">Discover</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">Unique Experiences</h3>
                  <p className="text-gray-600 leading-relaxed">Find unique experiences and hidden gems that showcase the best of what this region has to offer.</p>
                </div>
              </div>
              
              <div className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                <div className="relative h-48 bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-500">
                  <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-6xl">🗺️</span>
                  </div>
                  <div className="absolute top-4 right-4">
                    <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Popular</span>
                  </div>
                </div>
                <div className="p-6 text-center">
                  <div className="flex items-center justify-center mb-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    <span className="text-blue-600 text-sm font-medium uppercase tracking-wider">Explore</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">Diverse Landscapes</h3>
                  <p className="text-gray-600 leading-relaxed">Navigate through diverse landscapes and cultures that make Nepal one of the world's most fascinating destinations.</p>
                </div>
              </div>
              
              <div className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                <div className="relative h-48 bg-gradient-to-br from-green-400 via-emerald-500 to-teal-500">
                  <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-6xl">📸</span>
                  </div>
                  <div className="absolute top-4 right-4">
                    <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">Memorable</span>
                  </div>
                </div>
                <div className="p-6 text-center">
                  <div className="flex items-center justify-center mb-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-green-600 text-sm font-medium uppercase tracking-wider">Experience</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-green-600 transition-colors">Lasting Memories</h3>
                  <p className="text-gray-600 leading-relaxed">Create lasting memories of your journey through authentic experiences and breathtaking moments.</p>
                </div>
              </div>
            </div>

            {/* Call to Action */}
            <div className="text-center mt-16">
              <div className="bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready to Explore {category.name}?</h3>
                <p className="text-gray-600 mb-6">Discover all the amazing experiences this category has to offer in Nepal.</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button 
                    onClick={() => setShowAIAssistant(true)}
                    className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-3 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transform hover:scale-105 transition-all duration-200 shadow-lg"
                  >
                    Explore {category.name}
                  </button>
                  <Link
                    href={`/places?category=${category.slug}`}
                    className="border-2 border-orange-500 text-orange-600 px-8 py-3 rounded-xl font-semibold hover:bg-orange-50 transition-all duration-200 text-center"
                  >
                    View All Places
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading {slug} places...</p>
        </div>
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📍</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Category Not Found</h2>
          <p className="text-gray-600 mb-4">{error || `Category "${slug}" not found`}</p>
          <button 
            onClick={() => window.location.href = '/'} 
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 mr-4"
          >
            Go Home
          </button>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <CategoryPageLayout category={category} places={places}>
      {getCategorySpecificContent()}

      {/* Simple Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <div className="text-center">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Book Your Experience</h3>
              <p className="text-gray-600 mb-6">
                Ready to explore {category?.name}? Our guides and services are here to make your adventure unforgettable!
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  href={`/guides?category=${category?.slug}`}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  onClick={() => setShowBookingModal(false)}
                >
                  Browse Expert Guides
                </Link>
                <Link
                  href={`/services?category=${category?.slug}`}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  onClick={() => setShowBookingModal(false)}
                >
                  View Tour Packages
                </Link>
                <Link
                  href={`/accommodations?near=${category?.slug}`}
                  className="border-2 border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                  onClick={() => setShowBookingModal(false)}
                >
                  Find Accommodations
                </Link>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="text-gray-500 hover:text-gray-700 py-2"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Assistant Floating Button */}
      <button
        onClick={() => setShowAIAssistant(true)}
        className="fixed bottom-6 right-6 w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center group z-50 hover:scale-105"
        aria-label="Open Category Assistant"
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
        <CategoryAssistant
          category={category}
          places={places}
          onClose={() => setShowAIAssistant(false)}
        />
      )}
    </CategoryPageLayout>
  );
}
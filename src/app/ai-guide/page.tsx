'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, MapPin, Hotel, User, Briefcase, Map, Calendar, Clock, Star, DollarSign, Users, Lightbulb, Navigation, X, Maximize2, Minimize2, Brain, Zap, Camera } from 'lucide-react';
import Header from '@/components/Header';
import { 
  AITourismCore,
  AITourismOverview, 
  AIGuideWidget,
  AITourismToolbar,
  AIUtils,
  setupAITourism,
  type ToolbarAction,
  type SuggestionAction 
} from '@/components/ai';
import { apiClient } from '@/lib/api';
import { Place, Accommodation, GuideService, LocalService } from '@/lib/types';

const SAMPLE_PROMPTS = [
  "I want to go trekking in the Himalayas for 10 days with a group of 4 friends",
  "Planning a cultural tour of Kathmandu valley for 3 days, need accommodation and guide",
  "Looking for wildlife safari experience in Chitwan National Park",
  "Want to explore Pokhara lakes and mountains, budget travel for couples",
  "Adventure activities near Everest Base Camp, need experienced mountain guide",
  "Family-friendly places to visit in Nepal with kids, comfortable accommodation",
  "Photography tour of ancient temples and architecture",
  "Spiritual journey to Buddhist monasteries and meditation centers"
];

interface AIGuideResults {
  status: string;
  user_prompt: string;
  ai_analysis: any;
  results: {
    places: Place[];
    accommodations: Accommodation[];
    guides: GuideService[];
    services: LocalService[];
  };
  summary: {
    total_results: number;
    places_found: number;
    accommodations_found: number;
    guides_found: number;
    services_found: number;
  };
}

export default function AIGuidePage() {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showWidget, setShowWidget] = useState(false);
  const [currentResults, setCurrentResults] = useState<AIGuideResults | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showAdvancedAI, setShowAdvancedAI] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<'standard' | 'advanced'>('standard');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Initialize AI Tourism setup
  const aiConfig = setupAITourism('homepage', {
    userName: 'Travel Explorer',
    enableVoiceAssistant: false,
    enableAutoSuggestions: true,
    theme: 'light',
    position: 'bottom-right'
  });

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [prompt]);

  const handleSubmit = async (submittedPrompt?: string) => {
    const finalPrompt = submittedPrompt || prompt;
    if (!finalPrompt.trim()) return;

    setIsLoading(true);
    try {
      // Use the API client instead of direct fetch
      const data = await apiClient.analyzeAIGuide(finalPrompt);
      
      if (data.status === 'success') {
        setCurrentResults(data);
        setShowWidget(true);
        if (!submittedPrompt) {
          setPrompt('');
        }
      } else {
        console.error('Error:', data);
        // Handle error case when status is not success
      }
    } catch (error) {
      console.error('Network error:', error);
      // Handle error
    } finally {
      setIsLoading(false);
    }
  };

  const handleSamplePrompt = (samplePrompt: string) => {
    setPrompt(samplePrompt);
    handleSubmit(samplePrompt);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI Travel Guide
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Describe your dream travel experience and let our AI guide help you discover the perfect places, 
            accommodations, guides, and services in Nepal.
          </p>
        </div>

        {/* AI Mode Selector */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Brain className="w-5 h-5 text-purple-600 mr-2" />
              Choose Your AI Experience
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => setSelectedPreset('standard')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedPreset === 'standard' 
                    ? 'border-blue-500 bg-blue-50 text-blue-700' 
                    : 'border-gray-200 hover:border-blue-300 text-gray-700'
                }`}
              >
                <Zap className="w-6 h-6 mx-auto mb-2" />
                <div className="font-medium">Standard AI</div>
                <div className="text-sm opacity-75">Smart recommendations & chat</div>
              </button>
              <button
                onClick={() => setSelectedPreset('advanced')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedPreset === 'advanced' 
                    ? 'border-purple-500 bg-purple-50 text-purple-700' 
                    : 'border-gray-200 hover:border-purple-300 text-gray-700'
                }`}
              >
                <Brain className="w-6 h-6 mx-auto mb-2" />
                <div className="font-medium">Advanced AI</div>
                <div className="text-sm opacity-75">Full toolkit & insights</div>
              </button>
            </div>
          </div>
        </div>

        {/* Main Input Section */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="mb-6">
              <label className="block text-lg font-semibold text-gray-800 mb-3">
                What&apos;s your travel dream?
              </label>
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Tell me about your travel plans... Where do you want to go? What activities interest you? What's your budget? How many people? Any special requirements?"
                  className="w-full min-h-[120px] max-h-[300px] p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all resize-none text-gray-700 leading-relaxed"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      handleSubmit();
                    }
                  }}
                />
                <div className="absolute bottom-3 right-3 flex items-center space-x-2">
                  <button
                    onClick={() => setShowAdvancedAI(true)}
                    className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors"
                    title="Advanced AI Features"
                  >
                    <Brain className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-gray-400">Cmd+Enter to send</span>
                  <button
                    onClick={() => handleSubmit()}
                    disabled={!prompt.trim() || isLoading}
                    className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
            
            {/* Features Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-gray-100">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-blue-500" />
                <span>Places & Attractions</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Hotel className="w-4 h-4 text-green-500" />
                <span>Accommodations</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <User className="w-4 h-4 text-purple-500" />
                <span>Tour Guides</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Briefcase className="w-4 h-4 text-orange-500" />
                <span>Local Services</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sample Prompts */}
        <div className="max-w-4xl mx-auto mb-12">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Lightbulb className="w-5 h-5 text-yellow-500 mr-2" />
            Need inspiration? Try these examples:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SAMPLE_PROMPTS.map((samplePrompt, index) => (
              <button
                key={index}
                onClick={() => handleSamplePrompt(samplePrompt)}
                className="text-left p-4 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all text-sm text-gray-700 leading-relaxed group"
              >
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 group-hover:bg-blue-600 transition-colors flex-shrink-0"></div>
                  <span className="group-hover:text-blue-700">{samplePrompt}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8 border border-blue-100">
            <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">
              How AI Travel Guide Works
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold">1</span>
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Describe Your Trip</h4>
                <p className="text-sm text-gray-600">Tell us your travel preferences, destinations, budget, and interests</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold">2</span>
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">AI Analysis</h4>
                <p className="text-sm text-gray-600">Our AI analyzes your request and understands your travel needs</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold">3</span>
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Smart Search</h4>
                <p className="text-sm text-gray-600">Searches our database for the best matching options</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-white font-bold">4</span>
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Get Results</h4>
                <p className="text-sm text-gray-600">Receive personalized recommendations with all details</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Guide Widget - Full Width Professional Layout */}
      {showWidget && currentResults && (
        <div className="w-full mt-8 mb-12 px-4">
          <div className="max-w-7xl mx-auto">
            <AIGuideWidget
              results={currentResults}
              onClose={() => setShowWidget(false)}
              isFullscreen={isFullscreen}
              onToggleFullscreen={toggleFullscreen}
              // Pass additional context
              userContext={{
                userName: 'Travel Explorer',
                currentPage: 'home',
                selectedPreset,
                userPrompt: currentResults.user_prompt
              }}
            />
          </div>
        </div>
      )}

      {/* AI Systems - Only show when widget is NOT active */}
      {!showWidget && (
        <>
          {/* Enhanced AI Tourism Overview */}
          {showAdvancedAI && (
            <AITourismOverview
              userName="Travel Explorer"
              currentPage="home"
              featuredPlaces={[]}
              categories={[]}
              showFloatingToolbar={true}
              showAutoSuggestions={true}
              enableVoiceAssistant={false}
              theme="light"
              position="bottom-right"
              onClose={() => setShowAdvancedAI(false)}
              onNavigate={(page) => console.log('Navigate to:', page)}
              onSearch={(query) => console.log('Search:', query)}
            />
          )}

          {/* Core AI Tourism System - Only when advanced is not shown */}
          {!showAdvancedAI && (
            <AITourismCore
              userName="Travel Explorer"
              currentPage="home"
              pageData={{
                places: currentResults?.results?.places || [],
                categories: [],
                featured: true,
                currentQuery: prompt
              }}
              userPreferences={{
                language: 'en-US',
                budget: 'mid-range',
                interests: ['trekking', 'culture', 'photography'],
                groupSize: 2
              }}
              enableVoiceAssistant={false}
              enableAutoSuggestions={true}
              enableSmartToolbar={true}
              enableRealTimeSearch={true}
              theme="light"
              position="bottom-right"
              displayMode={selectedPreset === 'advanced' ? 'expanded' : 'compact'}
              showBranding={true}
              onNavigate={(path) => console.log('Navigate:', path)}
              onBooking={(service) => console.log('Book:', service)}
              onFavorite={(item) => console.log('Favorite:', item)}
              onShare={(content) => console.log('Share:', content)}
              onFeedback={(feedback) => console.log('Feedback:', feedback)}
            />
          )}
        </>
      )}
    </div>
  );
}

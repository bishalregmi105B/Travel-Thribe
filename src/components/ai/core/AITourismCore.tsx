"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  MapPin, 
  MessageSquare,
  Brain,
  Zap,
  Globe,
  Navigation,
  Camera,
  Calendar,
  Heart,
  Star,
  Users,
  TrendingUp,
  Shield,
  Headphones,
  Mic,
  MicOff,
  Volume2,
  Eye,
  EyeOff,
  Settings,
  HelpCircle,
  X
} from 'lucide-react';

// Core Components
import AIAssistant from './AIAssistant';
import AIGuideWidget from './AIGuideWidget';

// Toolbar Components
import AITourismToolbar from '../toolbar/AITourismToolbar';
import FloatingSelectionToolbar from '../toolbar/FloatingSelectionToolbar';
import AutoSuggestionBubble from '../toolbar/AutoSuggestionBubble';

// Tourism Adapters
import {
  HomepageAssistant,
  PlaceDetailAssistant,
  BookingAssistant,
  NavigationAssistant,
  ServicesAssistant,
  GuidesAssistant,
  AccommodationAssistant
} from '../adapters/tourism';

// Types
import { 
  ToolbarAction, 
  SuggestionAction, 
  AssistantMode, 
  AIAssistantProps,
  AIContentType 
} from '../types/AIAssistantTypes';

// API Integration
import { apiClient } from '@/lib/api';

interface AITourismCoreProps {
  // Context
  userName?: string;
  currentPage?: 'home' | 'place' | 'accommodation' | 'service' | 'guide' | 'booking' | 'search';
  pageData?: any;
  userPreferences?: {
    language?: string;
    budget?: 'budget' | 'mid-range' | 'luxury';
    interests?: string[];
    accessibility?: boolean;
    groupSize?: number;
  };
  
  // Features
  enableVoiceAssistant?: boolean;
  enableAutoSuggestions?: boolean;
  enableSmartToolbar?: boolean;
  enableRealTimeSearch?: boolean;
  enableOfflineMode?: boolean;
  
  // UI Configuration  
  theme?: 'light' | 'dark' | 'auto';
  position?: 'bottom-right' | 'bottom-left' | 'center' | 'floating';
  displayMode?: 'compact' | 'expanded' | 'fullscreen';
  showBranding?: boolean;
  
  // Callbacks
  onDataUpdate?: (data: any) => void;
  onNavigate?: (path: string, params?: any) => void;
  onBooking?: (service: any) => void;
  onFavorite?: (item: any) => void;
  onShare?: (content: any) => void;
  onFeedback?: (feedback: any) => void;
}

// Advanced AI Tourism Features
interface AICapabilities {
  naturalLanguageProcessing: boolean;
  multiLanguageSupport: boolean;
  voiceRecognition: boolean;
  imageAnalysis: boolean;
  locationAwareness: boolean;
  predictiveAnalytics: boolean;
  personalizedRecommendations: boolean;
  realTimeTranslation: boolean;
  culturalInsights: boolean;
  weatherIntegration: boolean;
  bookingIntegration: boolean;
  socialIntegration: boolean;
}

const DEFAULT_CAPABILITIES: AICapabilities = {
  naturalLanguageProcessing: true,
  multiLanguageSupport: true,
  voiceRecognition: true,
  imageAnalysis: false, // Requires additional setup
  locationAwareness: true,
  predictiveAnalytics: true,
  personalizedRecommendations: true,
  realTimeTranslation: true,
  culturalInsights: true,
  weatherIntegration: true,
  bookingIntegration: true,
  socialIntegration: false
};

const AITourismCore: React.FC<AITourismCoreProps> = ({
  userName = 'Traveler',
  currentPage = 'home',
  pageData = {},
  userPreferences = {},
  enableVoiceAssistant = true,
  enableAutoSuggestions = true,
  enableSmartToolbar = true,
  enableRealTimeSearch = true,
  enableOfflineMode = false,
  theme = 'light',
  position = 'bottom-right',
  displayMode = 'compact',
  showBranding = true,
  onDataUpdate,
  onNavigate,
  onBooking,
  onFavorite,
  onShare,
  onFeedback
}) => {
  // Core State
  const [isActive, setIsActive] = useState(false);
  const [currentMode, setCurrentMode] = useState<AssistantMode>('chat');
  const [selectedAdapter, setSelectedAdapter] = useState<string>('default');
  const [isMinimized, setIsMinimized] = useState(displayMode === 'compact');
  const [isFullscreen, setIsFullscreen] = useState(displayMode === 'fullscreen');
  
  // AI State
  const [aiResponse, setAiResponse] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<any[]>([]);
  const [currentCapabilities, setCurrentCapabilities] = useState<AICapabilities>(DEFAULT_CAPABILITIES);
  
  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(userPreferences.language || 'en-US');
  
  // Selection State
  const [selectedText, setSelectedText] = useState('');
  const [selectionPosition, setSelectionPosition] = useState<any>(null);
  
  // Smart Context
  const [smartSuggestions, setSmartSuggestions] = useState<SuggestionAction[]>([]);
  const [contextualInsights, setContextualInsights] = useState<any[]>([]);
  const [personalizedContent, setPersonalizedContent] = useState<any[]>([]);

  // Initialize capabilities based on browser support
  useEffect(() => {
    const checkCapabilities = () => {
      const capabilities = { ...DEFAULT_CAPABILITIES };
      
      // Check voice recognition support
      if (typeof window !== 'undefined') {
        capabilities.voiceRecognition = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
        setSpeechSupported(capabilities.voiceRecognition);
        
        // Check other browser APIs
        capabilities.locationAwareness = 'geolocation' in navigator;
        capabilities.imageAnalysis = 'FileReader' in window;
      }
      
      setCurrentCapabilities(capabilities);
    };

    checkCapabilities();
  }, []);

  // Generate smart context-aware system prompt
  const systemPrompt = useMemo(() => {
    let prompt = `You are AIRIM (AI Tourism & Travel Intelligence), an advanced AI assistant specialized in Nepal tourism and travel. You're helping ${userName} explore Nepal's incredible destinations.\n\n`;
    
    prompt += `🏔️ NEPAL EXPERTISE:\n`;
    prompt += `- Complete knowledge of all 7 provinces and 753 municipalities\n`;
    prompt += `- Real-time insights on weather, seasons, and accessibility\n`;
    prompt += `- Cultural expertise: Hindu-Buddhist traditions, festivals, customs\n`;
    prompt += `- Adventure activities: Trekking routes, mountaineering, wildlife safaris\n`;
    prompt += `- Practical knowledge: Transportation, accommodation, permits, costs\n`;
    prompt += `- Local insights: Food, markets, hidden gems, photo spots\n\n`;

    prompt += `🎯 YOUR CAPABILITIES:\n`;
    prompt += `- Natural conversation in ${currentLanguage === 'ne-NP' ? 'Nepali and English' : 'multiple languages'}\n`;
    prompt += `- Personalized recommendations based on interests and budget\n`;
    prompt += `- Real-time assistance with bookings and reservations\n`;
    prompt += `- Cultural sensitivity and local etiquette guidance\n`;
    prompt += `- Safety recommendations and travel advisories\n`;
    prompt += `- Photography and adventure planning support\n\n`;

    // Add page-specific context
    switch (currentPage) {
      case 'home':
        prompt += `📍 CURRENT CONTEXT: Homepage - Help users discover and plan their Nepal journey\n`;
        break;
      case 'place':
        prompt += `📍 CURRENT CONTEXT: Place Detail - ${pageData.name || 'Destination'}\n`;
        if (pageData.name) {
          prompt += `Location Details:\n`;
          prompt += `- Name: ${pageData.name}\n`;
          prompt += `- Location: ${pageData.city_name || 'Nepal'}\n`;
          prompt += `- Type: ${pageData.category_name || 'Destination'}\n`;
          prompt += `- Difficulty: ${pageData.difficulty_level || 'Moderate'}\n`;
          prompt += `- Rating: ${pageData.average_rating || 'Not rated'}\n`;
        }
        break;
      case 'accommodation':
        prompt += `📍 CURRENT CONTEXT: Accommodation Search - Help find perfect stays\n`;
        break;
      case 'booking':
        prompt += `📍 CURRENT CONTEXT: Booking Process - Assist with reservations\n`;
        break;
    }

    // Add user preferences
    if (userPreferences.budget) {
      prompt += `💰 USER BUDGET: ${userPreferences.budget} range\n`;
    }
    if (userPreferences.interests?.length) {
      prompt += `🎪 USER INTERESTS: ${userPreferences.interests.join(', ')}\n`;
    }
    if (userPreferences.groupSize) {
      prompt += `👥 GROUP SIZE: ${userPreferences.groupSize} people\n`;
    }

    prompt += `\n✨ PERSONALITY: Be enthusiastic, knowledgeable, culturally aware, and helpful. Use appropriate emojis and provide actionable advice. Always consider safety, respect for local culture, and sustainable tourism practices.`;

    return prompt;
  }, [userName, currentPage, pageData, userPreferences, currentLanguage]);

  // Smart toolbar actions based on context and capabilities
  const contextualActions = useMemo<ToolbarAction[]>(() => {
    const actions: ToolbarAction[] = [
      {
        id: 'smart_explore',
        label: 'Smart Explore',
        icon: <Brain className="h-4 w-4" />,
        action: 'chat',
        prompt: 'Show me personalized destination recommendations based on my interests and current season'
      },
      {
        id: 'quick_plan',
        label: 'Quick Plan',
        icon: <Zap className="h-4 w-4" />,
        action: 'chat',
        prompt: 'Help me create a quick itinerary for my available time and budget'
      },
      {
        id: 'local_insider',
        label: 'Local Insights',
        icon: <Users className="h-4 w-4" />,
        action: 'suggestions',
        prompt: 'Give me insider tips and hidden gems that locals recommend'
      },
      {
        id: 'photo_guide',
        label: 'Photo Guide',
        icon: <Camera className="h-4 w-4" />,
        action: 'chat',
        prompt: 'Show me the best photography spots and timing for stunning shots'
      }
    ];

    // Add location-aware actions
    if (currentCapabilities.locationAwareness) {
      actions.push({
        id: 'nearby_attractions',
        label: 'Nearby',
        icon: <Navigation className="h-4 w-4" />,
        action: 'chat',
        prompt: 'What interesting places are near my current location?'
      });
    }

    // Add voice actions
    if (currentCapabilities.voiceRecognition && enableVoiceAssistant) {
      actions.push({
        id: 'voice_assistant',
        label: 'Voice Chat',
        icon: isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />,
        action: 'chat',
        prompt: 'Start voice conversation'
      });
    }

    // Add translation if multilingual
    if (currentCapabilities.multiLanguageSupport) {
      actions.push({
        id: 'translate_help',
        label: 'Translate',
        icon: <Globe className="h-4 w-4" />,
        action: 'translate',
        prompt: 'Help me communicate with locals'
      });
    }

    return actions;
  }, [currentCapabilities, enableVoiceAssistant, isListening]);

  // Generate smart suggestions based on context
  const generateSmartSuggestions = useCallback(async () => {
    setIsProcessing(true);
    
    try {
      // Context-based suggestions
      const baseSuggestions = [
        { id: 'weather', text: 'What\'s the weather like now?', action: 'chat' as AssistantMode },
        { id: 'budget_tips', text: 'Give me budget travel tips', action: 'suggestions' as AssistantMode },
        { id: 'safety_info', text: 'Important safety information', action: 'help' as AssistantMode },
        { id: 'cultural_guide', text: 'Local customs I should know', action: 'chat' as AssistantMode }
      ];

      // Add page-specific suggestions
      if (currentPage === 'place' && pageData.name) {
        baseSuggestions.unshift(
          { id: 'place_guide', text: `Complete guide to ${pageData.name}`, action: 'summary' as AssistantMode },
          { id: 'how_to_reach', text: `How to reach ${pageData.name}?`, action: 'chat' as AssistantMode }
        );
      }

      if (currentPage === 'home') {
        baseSuggestions.unshift(
          { id: 'trending', text: 'What\'s trending in Nepal tourism?', action: 'suggestions' as AssistantMode },
          { id: 'first_time', text: 'First-time visitor guide', action: 'summary' as AssistantMode }
        );
      }

      setSmartSuggestions(baseSuggestions);
    } catch (error) {
      console.error('Error generating suggestions:', error);
    }
    
    setIsProcessing(false);
  }, [currentPage, pageData]);

  // Initialize suggestions
  useEffect(() => {
    if (enableAutoSuggestions) {
      generateSmartSuggestions();
    }
  }, [enableAutoSuggestions, generateSmartSuggestions]);

  // Handle voice input
  const handleVoiceToggle = useCallback(() => {
    if (!speechSupported) {
      console.warn('Speech recognition not supported');
      return;
    }

    if (isListening) {
      // Stop listening
      setIsListening(false);
    } else {
      // Start listening
      setIsListening(true);
      
      // Implement voice recognition logic here
      // This would integrate with Web Speech API
    }
  }, [speechSupported, isListening]);

  // Handle text selection for floating toolbar
  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      
      if (text && text.length > 5) {
        const range = selection?.getRangeAt(0);
        if (range) {
          const rect = range.getBoundingClientRect();
          setSelectionPosition({
            x: rect.left + rect.width / 2,
            y: rect.top - 50,
            width: rect.width,
            height: rect.height
          });
          setSelectedText(text);
        }
      } else {
        setSelectionPosition(null);
        setSelectedText('');
      }
    };

    document.addEventListener('mouseup', handleSelection);
    return () => document.removeEventListener('mouseup', handleSelection);
  }, []);

  // Handle selection actions
  const handleSelectionAction = useCallback((actionType: string) => {
    console.log('Selection action:', actionType, selectedText);
    
    switch (actionType) {
      case 'explain':
        setCurrentMode('chat');
        setIsActive(true);
        break;
      case 'translate':
        setCurrentMode('translate');
        setIsActive(true);
        break;
      case 'summarize':
        setCurrentMode('summary');
        setIsActive(true);
        break;
    }
    
    // Clear selection
    setSelectionPosition(null);
    setSelectedText('');
  }, [selectedText]);

  // Render appropriate adapter based on context
  const renderActiveAdapter = () => {
    if (!isActive) return null;

    const commonProps = {
      userName,
      onClose: () => setIsActive(false)
    };

    switch (selectedAdapter) {
      case 'homepage':
        return (
          <HomepageAssistant 
            featuredPlaces={pageData.places || []}
            categories={pageData.categories || []}
            {...commonProps}
          />
        );
      case 'place':
        return (
          <PlaceDetailAssistant
            place={pageData}
            {...commonProps}
          />
        );
      case 'services':
        return (
          <ServicesAssistant
            filters={{}}
            location={pageData.location || 'Nepal'}
            {...commonProps}
          />
        );
      case 'accommodation':
        return (
          <AccommodationAssistant
            location={pageData.location || 'Nepal'}
            {...commonProps}
          />
        );
      default:
        return (
          <AIAssistant
            systemPrompt={systemPrompt}
            contentForAI={JSON.stringify(pageData)}
            toolbarActions={contextualActions}
            suggestions={smartSuggestions}
            enabledModes={['chat', 'summary', 'suggestions', 'translate', 'help']}
            mode={currentMode}
            onModeChange={setCurrentMode}
            theme={theme}
            {...commonProps}
          />
        );
    }
  };

  return (
    <div className="ai-tourism-core relative">
      {/* Floating Selection Toolbar */}
      {enableSmartToolbar && selectionPosition && (
        <FloatingSelectionToolbar
          position={selectionPosition}
          handleSelectionAction={handleSelectionAction}
          isToolbarVisible={!!selectionPosition}
        />
      )}

      {/* Auto-suggestion Bubble */}
      {enableAutoSuggestions && !isActive && smartSuggestions.length > 0 && (
        <div className={`fixed z-30 ${
          position === 'bottom-right' ? 'bottom-20 right-4' :
          position === 'bottom-left' ? 'bottom-20 left-4' :
          'bottom-20 left-1/2 transform -translate-x-1/2'
        }`}>
          <AutoSuggestionBubble
            suggestions={smartSuggestions.slice(0, 3)}
            onSuggestionClick={(suggestion) => {
              setCurrentMode(suggestion.action);
              setIsActive(true);
            }}
            isVisible={!isActive}
          />
        </div>
      )}

      {/* Main AI Interface */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className={`fixed z-50 ${
              isFullscreen ? 'inset-0' :
              position === 'bottom-right' ? 'bottom-4 right-4 w-96' :
              position === 'bottom-left' ? 'bottom-4 left-4 w-96' :
              position === 'center' ? 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96' :
              'bottom-4 right-4 w-96'
            } max-w-[90vw] max-h-[90vh]`}
          >
            {renderActiveAdapter()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Smart Tourism Toolbar */}
      {enableSmartToolbar && (
        <AITourismToolbar
          currentPage={currentPage}
          currentLocation={pageData}
          userName={userName}
          mode={currentMode}
          isMinimized={!isActive}
          isListening={isListening}
          showAdvancedFeatures={true}
          theme={theme}
          aiResponse={aiResponse}
          isLoading={isProcessing}
          actions={{
            onChat: () => setIsActive(true),
            onVoiceStart: handleVoiceToggle,
            onVoiceStop: handleVoiceToggle,
            onSearch: (query) => console.log('Search:', query),
            onClose: () => setIsActive(false)
          }}
          customActions={contextualActions}
          suggestions={smartSuggestions}
          onModeChange={setCurrentMode}
          onActionClick={(actionId) => {
            console.log('Action clicked:', actionId);
            setIsActive(true);
          }}
        />
      )}

      {/* Branding */}
      {showBranding && !isActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed bottom-2 right-2 text-xs text-gray-400 pointer-events-none z-10"
        >
          Powered by AI ✨
        </motion.div>
      )}
    </div>
  );
};

export default AITourismCore;

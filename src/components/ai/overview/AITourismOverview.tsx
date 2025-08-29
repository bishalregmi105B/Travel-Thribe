"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  MapPin, 
  Hotel, 
  User, 
  Briefcase, 
  Calendar, 
  Settings,
  MessageSquare,
  Brain,
  Compass,
  Search,
  Camera,
  Mountain,
  Zap,
  Star,
  Globe,
  Navigation,
  BookOpen,
  Info,
  ChevronRight,
  X
} from 'lucide-react';

// Core AI Components
import AIAssistant from '../core/AIAssistant';
import AIGuideWidget from '../core/AIGuideWidget';

// Toolbar Components
import FloatingSelectionToolbar from '../toolbar/FloatingSelectionToolbar';
import AssistantToolbar from '../toolbar/AssistantToolbar';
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

import { ToolbarAction, SuggestionAction, AssistantMode, AIAssistantProps } from '../types/AIAssistantTypes';

// Types
interface AITourismOverviewProps {
  // Context data
  userName?: string;
  currentPage?: 'home' | 'place' | 'accommodation' | 'service' | 'guide' | 'booking';
  featuredPlaces?: any[];
  categories?: any[];
  currentPlace?: any;
  currentService?: any;
  searchResults?: any;
  
  // UI Configuration
  showFloatingToolbar?: boolean;
  showAutoSuggestions?: boolean;
  enableVoiceAssistant?: boolean;
  theme?: 'light' | 'dark';
  position?: 'bottom-right' | 'bottom-left' | 'center';
  
  // Callbacks
  onClose?: () => void;
  onNavigate?: (page: string, params?: any) => void;
  onBooking?: (service: any) => void;
  onSearch?: (query: string) => void;
}

// AI Assistant Modes for Tourism
const TOURISM_MODES: AssistantMode[] = ['chat', 'summary', 'suggestions', 'help', 'translate'];

const AITourismOverview: React.FC<AITourismOverviewProps> = ({
  userName = 'Traveler',
  currentPage = 'home',
  featuredPlaces = [],
  categories = [],
  currentPlace = null,
  currentService = null,
  searchResults = null,
  showFloatingToolbar = true,
  showAutoSuggestions = true,
  enableVoiceAssistant = false,
  theme = 'light',
  position = 'bottom-right',
  onClose,
  onNavigate,
  onBooking,
  onSearch
}) => {
  // State management
  const [activeMode, setActiveMode] = useState<AssistantMode>('chat');
  const [isMinimized, setIsMinimized] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [toolbarPosition, setToolbarPosition] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<SuggestionAction[]>([]);
  const [activeAdapter, setActiveAdapter] = useState<string>('homepage');

  // Context-aware system prompt
  const systemPrompt = useMemo(() => {
    let basePrompt = `You are an advanced AI travel assistant for Travel Tribe Smart Cities, Nepal's premier tourism platform. You're helping ${userName} explore Nepal's incredible destinations and plan their perfect journey.\n\n`;
    
    basePrompt += `🏔️ NEPAL CONTEXT:\n`;
    basePrompt += `- Home to Mount Everest (8,848m) and 8 of world's 14 highest peaks\n`;
    basePrompt += `- Rich cultural heritage: Hindu and Buddhist temples, ancient kingdoms\n`;
    basePrompt += `- UNESCO World Heritage Sites: Kathmandu Valley, Chitwan, Lumbini, Sagarmatha\n`;
    basePrompt += `- Adventure activities: Trekking, mountaineering, rafting, paragliding\n`;
    basePrompt += `- Wildlife: Bengal tigers, one-horned rhinos, snow leopards\n`;
    basePrompt += `- Best seasons: Oct-Nov (clear views), Mar-May (warm weather, blooming rhododendrons)\n`;
    basePrompt += `- Currency: Nepalese Rupee (NPR), Credit cards accepted in cities\n`;
    basePrompt += `- Languages: Nepali (official), English widely spoken in tourist areas\n\n`;

    // Page-specific context
    switch (currentPage) {
      case 'home':
        basePrompt += `📍 CURRENT PAGE: Homepage - Help users discover destinations and plan trips\n`;
        if (featuredPlaces.length > 0) {
          basePrompt += `Featured Places Available:\n${featuredPlaces.map(p => `- ${p.name}: ${p.short_description}`).join('\n')}\n`;
        }
        break;
      case 'place':
        if (currentPlace) {
          basePrompt += `📍 CURRENT PAGE: Place Detail - ${currentPlace.name}\n`;
          basePrompt += `Location: ${currentPlace.city_name || 'Nepal'}\n`;
          basePrompt += `Description: ${currentPlace.short_description}\n`;
          basePrompt += `Difficulty: ${currentPlace.difficulty_level}\n`;
          basePrompt += `Rating: ${currentPlace.average_rating}/5 (${currentPlace.total_reviews} reviews)\n`;
        }
        break;
      case 'accommodation':
        basePrompt += `📍 CURRENT PAGE: Accommodations - Help find perfect stays\n`;
        break;
      case 'service':
        basePrompt += `📍 CURRENT PAGE: Local Services - Tours, guides, equipment rental\n`;
        break;
      case 'guide':
        basePrompt += `📍 CURRENT PAGE: Tour Guides - Professional local guides\n`;
        break;
    }

    basePrompt += `\n🎯 CAPABILITIES:\n`;
    basePrompt += `- Destination recommendations based on interests and budget\n`;
    basePrompt += `- Trip planning with itineraries and logistics\n`;
    basePrompt += `- Cultural insights and local customs\n`;
    basePrompt += `- Weather and seasonal advice\n`;
    basePrompt += `- Booking assistance for accommodations and services\n`;
    basePrompt += `- Safety tips and travel requirements\n`;
    basePrompt += `- Photography and adventure advice\n`;
    basePrompt += `- Local cuisine and restaurant recommendations\n\n`;

    basePrompt += `Always be enthusiastic, helpful, and provide practical, actionable advice. Use emojis appropriately to make responses engaging. If you're unsure about specific details, acknowledge it and suggest contacting local providers.`;

    return basePrompt;
  }, [userName, currentPage, featuredPlaces, currentPlace, currentService]);

  // Context-aware toolbar actions
  const toolbarActions = useMemo<ToolbarAction[]>(() => {
    const baseActions: ToolbarAction[] = [
      {
        id: 'explore_destinations',
        label: 'Explore Destinations',
        icon: <Mountain className="h-4 w-4" />,
        action: 'chat',
        prompt: 'Help me explore amazing destinations in Nepal based on my interests'
      },
      {
        id: 'plan_trip',
        label: 'Plan Trip',
        icon: <Calendar className="h-4 w-4" />,
        action: 'chat',
        prompt: 'Help me plan a detailed trip itinerary for Nepal'
      },
      {
        id: 'find_accommodation',
        label: 'Find Stay',
        icon: <Hotel className="h-4 w-4" />,
        action: 'chat',
        prompt: 'Recommend accommodations based on my budget and preferences'
      },
      {
        id: 'local_guides',
        label: 'Find Guides',
        icon: <User className="h-4 w-4" />,
        action: 'chat',
        prompt: 'Help me find experienced local guides for my activities'
      },
      {
        id: 'photography_tips',
        label: 'Photo Tips',
        icon: <Camera className="h-4 w-4" />,
        action: 'chat',
        prompt: 'Give me photography tips for capturing Nepal\'s beauty'
      },
      {
        id: 'cultural_insights',
        label: 'Cultural Guide',
        icon: <Globe className="h-4 w-4" />,
        action: 'chat',
        prompt: 'Tell me about Nepali culture, customs, and etiquette'
      }
    ];

    // Add page-specific actions
    if (currentPage === 'place' && currentPlace) {
      baseActions.unshift({
        id: 'place_details',
        label: `About ${currentPlace.name}`,
        icon: <Info className="h-4 w-4" />,
        action: 'summary',
        prompt: `Tell me everything about ${currentPlace.name} - activities, best time to visit, how to get there, and insider tips`
      });
    }

    return baseActions;
  }, [currentPage, currentPlace]);

  // Auto-suggestions based on context
  const autoSuggestions = useMemo<SuggestionAction[]>(() => {
    const baseSuggestions: SuggestionAction[] = [
      {
        id: 'weather_advice',
        text: 'What\'s the weather like in Nepal right now?',
        action: 'chat'
      },
      {
        id: 'budget_trip',
        text: 'Plan a budget-friendly 7-day Nepal trip',
        action: 'chat'
      },
      {
        id: 'everest_base_camp',
        text: 'Tell me about Everest Base Camp trek',
        action: 'chat'
      },
      {
        id: 'cultural_experiences',
        text: 'What cultural experiences shouldn\'t I miss?',
        action: 'chat'
      }
    ];

    // Context-specific suggestions
    if (currentPage === 'home' && featuredPlaces.length > 0) {
      const placeSuggestion = featuredPlaces[0];
      baseSuggestions.unshift({
        id: 'featured_place',
        text: `Tell me more about ${placeSuggestion.name}`,
        action: 'chat'
      });
    }

    if (currentPage === 'place' && currentPlace) {
      baseSuggestions.unshift({
        id: 'current_place_info',
        text: `How do I get to ${currentPlace.name}?`,
        action: 'chat'
      });
    }

    return baseSuggestions;
  }, [currentPage, featuredPlaces, currentPlace]);

  // Selection handler for floating toolbar
  const handleSelectionAction = (actionType: string) => {
    console.log('Selection action:', actionType, 'Selected text:', selectedText);
    
    switch (actionType) {
      case 'explain':
        setActiveMode('chat');
        setShowAssistant(true);
        break;
      case 'summarize':
        setActiveMode('summary');
        setShowAssistant(true);
        break;
      case 'suggest':
        setActiveMode('suggestions');
        setShowAssistant(true);
        break;
      case 'translate':
        setActiveMode('translate');
        setShowAssistant(true);
        break;
    }
  };

  // Handle text selection for floating toolbar
  useEffect(() => {
    const handleTextSelection = () => {
      const selection = window.getSelection();
      const selectedText = selection?.toString().trim();
      
      if (selectedText && selectedText.length > 5 && showFloatingToolbar) {
        const range = selection?.getRangeAt(0);
        if (range) {
          const rect = range.getBoundingClientRect();
          setToolbarPosition({
            x: rect.left + (rect.width / 2),
            y: rect.top - 50,
            width: rect.width,
            height: rect.height
          });
          setSelectedText(selectedText);
        }
      } else {
        setToolbarPosition(null);
        setSelectedText('');
      }
    };

    document.addEventListener('mouseup', handleTextSelection);
    return () => document.removeEventListener('mouseup', handleTextSelection);
  }, [showFloatingToolbar]);

  // Render appropriate adapter based on current page
  const renderCurrentAdapter = () => {
    if (!showAssistant) return null;

    const commonProps = {
      onClose: () => setShowAssistant(false)
    };

    switch (activeAdapter) {
      case 'homepage':
        return (
          <HomepageAssistant 
            userName={userName}
            featuredPlaces={featuredPlaces}
            categories={categories}
            {...commonProps}
          />
        );
      case 'place':
        return currentPlace ? (
          <PlaceDetailAssistant
            place={currentPlace}
            userName={userName}
            {...commonProps}
          />
        ) : null;
      case 'booking':
        return (
          <BookingAssistant
            userName={userName}
            service={currentService}
            {...commonProps}
          />
        );
      case 'navigation':
        return (
          <NavigationAssistant
            userName={userName}
            currentLocation={currentPlace}
            {...commonProps}
          />
        );
      case 'services':
        return (
          <ServicesAssistant
            userName={userName}
            filters={{}}
            location="Nepal"
            {...commonProps}
          />
        );
      case 'accommodation':
        return (
          <AccommodationAssistant
            userName={userName}
            location={currentPlace?.city_name || 'Nepal'}
            {...commonProps}
          />
        );
      default:
        return (
          <AIAssistant
            systemPrompt={systemPrompt}
            contentForAI={`Current page: ${currentPage}`}
            toolbarActions={toolbarActions}
            suggestions={autoSuggestions}
            enabledModes={TOURISM_MODES}
            mode={activeMode}
            onModeChange={setActiveMode}
            onClose={() => setShowAssistant(false)}
            theme={theme}
          />
        );
    }
  };

  return (
    <div className="ai-tourism-overview">
      {/* Floating Selection Toolbar */}
      {showFloatingToolbar && (
        <FloatingSelectionToolbar
          position={toolbarPosition}
          handleSelectionAction={handleSelectionAction}
          isToolbarVisible={!!toolbarPosition}
        />
      )}

      {/* Auto-suggestion Bubble */}
      {showAutoSuggestions && !showAssistant && (
        <div className={`fixed z-40 ${position === 'bottom-right' ? 'bottom-20 right-4' : position === 'bottom-left' ? 'bottom-20 left-4' : 'bottom-10 left-1/2 transform -translate-x-1/2'}`}>
          <AutoSuggestionBubble
            suggestions={autoSuggestions.slice(0, 3)}
            onSuggestionClick={(suggestion) => {
              setShowAssistant(true);
              setActiveMode(suggestion.action as AssistantMode);
            }}
            isVisible={true}
          />
        </div>
      )}

      {/* Main AI Assistant */}
      <AnimatePresence>
        {showAssistant && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            className={`fixed z-50 ${
              position === 'bottom-right' ? 'bottom-4 right-4 w-96' :
              position === 'bottom-left' ? 'bottom-4 left-4 w-96' :
              'bottom-4 left-1/2 transform -translate-x-1/2 w-[90vw] max-w-md'
            }`}
          >
            {renderCurrentAdapter()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Assistant Toggle Button */}
      {!showAssistant && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAssistant(true)}
          className={`fixed z-40 w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group ${
            position === 'bottom-right' ? 'bottom-4 right-4' :
            position === 'bottom-left' ? 'bottom-4 left-4' :
            'bottom-4 left-1/2 transform -translate-x-1/2'
          }`}
        >
          <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform duration-200" />
          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            AI Travel Assistant
          </div>
        </motion.button>
      )}

      {/* Quick Action Pills */}
      {!showAssistant && (
        <div className={`fixed z-30 flex flex-col gap-2 ${
          position === 'bottom-right' ? 'bottom-20 right-4' :
          position === 'bottom-left' ? 'bottom-20 left-4' :
          'bottom-20 left-1/2 transform -translate-x-1/2'
        }`}>
          <motion.div
            initial={{ opacity: 0, x: position.includes('right') ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col gap-2"
          >
            {toolbarActions.slice(0, 3).map((action, index) => (
              <motion.button
                key={action.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setActiveAdapter('default');
                  setActiveMode(action.action as AssistantMode);
                  setShowAssistant(true);
                }}
                className="flex items-center gap-2 bg-white text-gray-700 px-3 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 text-sm font-medium border border-gray-200 hover:border-blue-300"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {action.icon}
                <span>{action.label}</span>
                <ChevronRight className="w-3 h-3 opacity-50" />
              </motion.button>
            ))}
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AITourismOverview;

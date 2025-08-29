"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  MessageSquare,
  Mic,
  MicOff,
  Search,
  MapPin,
  Calendar,
  Camera,
  Navigation,
  Heart,
  Star,
  Clock,
  Globe,
  Zap,
  Brain,
  BookOpen,
  Info,
  Settings,
  ChevronDown,
  ChevronUp,
  X,
  Volume2,
  VolumeX,
  Copy,
  Share,
  Download,
  RefreshCw
} from 'lucide-react';

// UI Components
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Types
import { ToolbarAction, SuggestionAction, AssistantMode } from '../types/AIAssistantTypes';

interface AITourismToolbarProps {
  // Current context
  currentPage?: string;
  currentLocation?: any;
  userName?: string;
  
  // Configuration
  mode?: AssistantMode;
  isMinimized?: boolean;
  isListening?: boolean;
  showAdvancedFeatures?: boolean;
  theme?: 'light' | 'dark';
  
  // AI Response State
  aiResponse?: string;
  isLoading?: boolean;
  hasError?: boolean;
  
  // Actions
  actions?: {
    onChat?: () => void;
    onVoiceStart?: () => void;
    onVoiceStop?: () => void;
    onSearch?: (query: string) => void;
    onSummarize?: () => void;
    onTranslate?: (language: string) => void;
    onNavigate?: (destination: string) => void;
    onBookmark?: () => void;
    onShare?: () => void;
    onSettings?: () => void;
    onClose?: () => void;
  };
  
  // Custom Actions
  customActions?: ToolbarAction[];
  suggestions?: SuggestionAction[];
  
  // Callbacks
  onModeChange?: (mode: AssistantMode) => void;
  onActionClick?: (actionId: string) => void;
}

const AITourismToolbar: React.FC<AITourismToolbarProps> = ({
  currentPage = 'home',
  currentLocation = null,
  userName = 'Traveler',
  mode = 'chat',
  isMinimized = false,
  isListening = false,
  showAdvancedFeatures = true,
  theme = 'light',
  aiResponse = '',
  isLoading = false,
  hasError = false,
  actions = {},
  customActions = [],
  suggestions = [],
  onModeChange,
  onActionClick
}) => {
  // State
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('quick');
  const [searchQuery, setSearchQuery] = useState('');
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  
  // Refs
  const searchInputRef = useRef<HTMLInputElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Check for voice support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setVoiceSupported('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
    }
  }, []);

  // Tourism-specific AI modes
  const tourismModes: { id: AssistantMode; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'chat', label: 'Chat', icon: <MessageSquare className="h-4 w-4" />, color: 'blue' },
    { id: 'summary', label: 'Summarize', icon: <BookOpen className="h-4 w-4" />, color: 'green' },
    { id: 'suggestions', label: 'Suggest', icon: <Sparkles className="h-4 w-4" />, color: 'purple' },
    { id: 'translate', label: 'Translate', icon: <Globe className="h-4 w-4" />, color: 'orange' },
    { id: 'help', label: 'Help', icon: <Info className="h-4 w-4" />, color: 'gray' },
  ];

  // Quick actions for tourism
  const quickActions = useMemo(() => [
    {
      id: 'find_places',
      label: 'Find Places',
      icon: <MapPin className="h-4 w-4" />,
      color: 'emerald',
      description: 'Discover amazing destinations'
    },
    {
      id: 'plan_trip',
      label: 'Plan Trip',
      icon: <Calendar className="h-4 w-4" />,
      color: 'blue',
      description: 'Create detailed itinerary'
    },
    {
      id: 'get_directions',
      label: 'Navigate',
      icon: <Navigation className="h-4 w-4" />,
      color: 'indigo',
      description: 'Get directions and routes'
    },
    {
      id: 'photo_spots',
      label: 'Photo Spots',
      icon: <Camera className="h-4 w-4" />,
      color: 'pink',
      description: 'Best photography locations'
    },
    {
      id: 'local_tips',
      label: 'Local Tips',
      icon: <Brain className="h-4 w-4" />,
      color: 'amber',
      description: 'Insider knowledge & tips'
    },
    {
      id: 'weather_info',
      label: 'Weather',
      icon: <Clock className="h-4 w-4" />,
      color: 'cyan',
      description: 'Current weather & forecast'
    }
  ], []);

  // Context-aware suggestions
  const contextualSuggestions = useMemo(() => {
    const baseSuggestions = [
      'What are the must-visit places in Nepal?',
      'Plan a 7-day trekking adventure',
      'Best time to visit Everest Base Camp',
      'Local customs I should know about',
      'Photography tips for mountain landscapes',
      'Budget-friendly accommodation options'
    ];

    // Add location-specific suggestions
    if (currentLocation) {
      baseSuggestions.unshift(
        `Tell me about ${currentLocation.name}`,
        `How to reach ${currentLocation.name}?`,
        `Best activities at ${currentLocation.name}`
      );
    }

    return baseSuggestions;
  }, [currentLocation]);

  // Handle mode change
  const handleModeChange = (newMode: AssistantMode) => {
    onModeChange?.(newMode);
  };

  // Handle action click
  const handleActionClick = (actionId: string) => {
    onActionClick?.(actionId);
    
    // Built-in actions
    switch (actionId) {
      case 'find_places':
        handleModeChange('suggestions');
        break;
      case 'plan_trip':
        handleModeChange('chat');
        break;
      case 'get_directions':
        actions.onNavigate?.(currentLocation?.name || '');
        break;
      case 'photo_spots':
        handleModeChange('chat');
        break;
      case 'local_tips':
        handleModeChange('suggestions');
        break;
      case 'weather_info':
        handleModeChange('chat');
        break;
    }
  };

  // Handle search
  const handleSearch = (query: string) => {
    actions.onSearch?.(query);
    setSearchQuery('');
  };

  // Handle voice input
  const handleVoiceToggle = () => {
    if (isListening) {
      actions.onVoiceStop?.();
    } else {
      actions.onVoiceStart?.();
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: string) => {
    handleSearch(suggestion);
    actions.onChat?.();
  };

  if (isMinimized) {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-4 right-4 z-50"
      >
        <Button
          onClick={() => actions.onChat?.()}
          size="lg"
          className="rounded-full w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <Sparkles className="h-6 w-6" />
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={toolbarRef}
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      className={cn(
        "fixed bottom-4 right-4 z-50 bg-white rounded-2xl shadow-2xl border border-gray-200",
        "w-96 max-w-[90vw]",
        theme === 'dark' && "bg-gray-800 border-gray-700"
      )}
    >
      {/* Header */}
      <div className={cn(
        "flex items-center justify-between p-4 border-b border-gray-200",
        "bg-gradient-to-r from-blue-50 to-purple-50 rounded-t-2xl",
        theme === 'dark' && "from-gray-700 to-gray-600 border-gray-600"
      )}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">AI Travel Assistant</h3>
            <p className="text-xs text-gray-600">Smart tourism guide for {userName}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-8 w-8 p-0"
          >
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={actions.onClose}
            className="h-8 w-8 p-0 text-gray-400 hover:text-red-500"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <AnimatePresence>
        {!isExpanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            {/* Mode Selector */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {tourismModes.map((modeItem) => (
                  <Button
                    key={modeItem.id}
                    variant={mode === modeItem.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleModeChange(modeItem.id)}
                    className={cn(
                      "flex items-center gap-2 whitespace-nowrap text-xs",
                      mode === modeItem.id && `bg-${modeItem.color}-500 hover:bg-${modeItem.color}-600`
                    )}
                  >
                    {modeItem.icon}
                    {modeItem.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Search Bar */}
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Ask about destinations, activities, or travel tips..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && searchQuery.trim() && handleSearch(searchQuery)}
                  className="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <div className="absolute right-2 top-1.5 flex items-center gap-1">
                  {voiceSupported && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleVoiceToggle}
                      className={cn(
                        "h-7 w-7 p-0",
                        isListening && "bg-red-100 text-red-600"
                      )}
                    >
                      {isListening ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => searchQuery.trim() && handleSearch(searchQuery)}
                    disabled={!searchQuery.trim()}
                    className="h-7 w-7 p-0"
                  >
                    <Zap className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="p-4 border-b border-gray-200">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Quick Actions</h4>
              <div className="grid grid-cols-2 gap-2">
                {quickActions.map((action) => (
                  <Button
                    key={action.id}
                    variant="outline"
                    size="sm"
                    onClick={() => handleActionClick(action.id)}
                    className={cn(
                      "flex items-center gap-2 justify-start h-auto p-3 text-left",
                      "hover:bg-gray-50 transition-colors duration-150"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center",
                      `bg-${action.color}-100 text-${action.color}-600`
                    )}>
                      {action.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-xs">{action.label}</div>
                      <div className="text-xs text-gray-500 truncate">{action.description}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Smart Suggestions */}
            <div className="p-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">💡 Smart Suggestions</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {contextualSuggestions.slice(0, 4).map((suggestion, index) => (
                  <motion.button
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left p-2 text-xs text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors duration-150 border border-transparent hover:border-blue-200"
                  >
                    {suggestion}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* AI Response Indicator */}
            {(isLoading || aiResponse || hasError) && (
              <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
                {isLoading && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>AI is thinking...</span>
                  </div>
                )}
                {hasError && (
                  <div className="flex items-center gap-2 text-sm text-red-600">
                    <X className="h-4 w-4" />
                    <span>Something went wrong. Please try again.</span>
                  </div>
                )}
                {aiResponse && !isLoading && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <Sparkles className="h-4 w-4" />
                      <span>Response ready</span>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <Share className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <Volume2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AITourismToolbar;

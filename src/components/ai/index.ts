
// Enhanced AI Tourism System - Complete Export Index

// Core Components
export { default as AITourismCore } from './core/AITourismCore';
export { default as AIAssistant } from './core/AIAssistant';
export { default as AIGuideWidget } from './core/AIGuideWidget';

// Overview & Integration
export { default as AITourismOverview } from './overview/AITourismOverview';

// Enhanced Toolbar System
export { default as AITourismToolbar } from './toolbar/AITourismToolbar';
export { default as FloatingSelectionToolbar } from './toolbar/FloatingSelectionToolbar';
export { default as AssistantToolbar } from './toolbar/AssistantToolbar';
export { default as AutoSuggestionBubble } from './toolbar/AutoSuggestionBubble';
export { default as SimpleAutoSuggestionBubble } from './toolbar/SimpleAutoSuggestionBubble';

// Tourism-Specific Adapters
export {
  HomepageAssistant,
  PlaceDetailAssistant,
  BookingAssistant,
  NavigationAssistant,
  AdminDashboardAssistant,
  AccommodationAssistant,
  AccommodationDetailAssistant,
  ServicesAssistant,
  GuidesAssistant,
  FavoritesAssistant,
  ProfileAssistant,
  CategoryAssistant,
} from './adapters/tourism';

// General Purpose Adapters
export { default as DashboardAssistant } from './adapters/DashboardAssistant';
export { default as AnalyticsAssistant } from './adapters/AnalyticsAssistant';
export { default as BlogAssistant } from './adapters/BlogAssistant';
export { default as VideoPlayerAssistant } from './adapters/VideoPlayerAssistant';
export { default as NotesAssistant } from './adapters/NotesAssistant';
export { default as GeneralProfileAssistant } from './adapters/ProfileAssistant';
export { default as CourseQA_Assistant } from './adapters/CourseQA_Assistant';

// Types and Interfaces
export type {
  ToolbarAction,
  SuggestionAction,
  AssistantMode,
  AIAssistantProps,
  AIContentType
} from './types/AIAssistantTypes';

// Utility Functions for AI Integration
export const AIUtils = {
  // Smart context generation based on page data
  generateContextPrompt: (pageType: string, data: any) => {
    switch (pageType) {
      case 'tourism-home':
        return `Tourism Homepage Context: Featured places (${data.places?.length || 0}), Categories available, User browsing destinations`;
      case 'tourism-place':
        return `Place Detail Context: ${data.name || 'Unknown Place'} - ${data.description || 'No description'} - Rating: ${data.rating || 'Not rated'}`;
      case 'tourism-booking':
        return `Booking Context: Service ${data.service?.name || 'Unknown'} - Price: ${data.price || 'Not specified'} - Available: ${data.available ? 'Yes' : 'No'}`;
      default:
        return `General Context: ${pageType} page with data available`;
    }
  },

  // Generate smart suggestions based on user context
  generateSmartSuggestions: (context: { page: string; userType: string; previousActions: string[] }) => {
    const suggestions = [];
    
    if (context.page === 'home') {
      suggestions.push(
        { text: 'Show me trending destinations', action: 'chat' },
        { text: 'Plan a weekend getaway', action: 'chat' },
        { text: 'Budget travel tips for Nepal', action: 'suggestions' }
      );
    }
    
    if (context.userType === 'first-time') {
      suggestions.push(
        { text: 'Nepal travel guide for beginners', action: 'summary' },
        { text: 'Essential items to pack', action: 'help' }
      );
    }
    
    return suggestions;
  },

  // Voice recognition utilities
  voiceUtils: {
    isSupported: () => {
      return typeof window !== 'undefined' && 
             ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
    },
    
    getSupportedLanguages: () => [
      { code: 'en-US', name: 'English (US)' },
      { code: 'en-GB', name: 'English (UK)' },
      { code: 'ne-NP', name: 'Nepali' },
      { code: 'hi-IN', name: 'Hindi' },
      { code: 'zh-CN', name: 'Chinese (Simplified)' },
      { code: 'ja-JP', name: 'Japanese' },
      { code: 'ko-KR', name: 'Korean' },
    ]
  },

  // Theme utilities
  themeUtils: {
    getThemeColors: (theme: 'light' | 'dark') => ({
      light: {
        primary: 'bg-blue-500',
        secondary: 'bg-purple-500',
        background: 'bg-white',
        text: 'text-gray-900',
        border: 'border-gray-200'
      },
      dark: {
        primary: 'bg-blue-600',
        secondary: 'bg-purple-600', 
        background: 'bg-gray-800',
        text: 'text-white',
        border: 'border-gray-600'
      }
    })[theme]
  }
};

// Pre-configured AI Tourism Setups
export const AITourismPresets = {
  // Homepage configuration
  homepage: {
    adapters: ['HomepageAssistant'],
    toolbarActions: ['smart_explore', 'quick_plan', 'local_insider'],
    autoSuggestions: true,
    voiceEnabled: true,
    position: 'bottom-right'
  },

  // Place detail page configuration  
  placeDetail: {
    adapters: ['PlaceDetailAssistant'],
    toolbarActions: ['place_guide', 'photo_spots', 'directions', 'book_tour'],
    autoSuggestions: true,
    voiceEnabled: true,
    position: 'bottom-right'
  },

  // Booking flow configuration
  booking: {
    adapters: ['BookingAssistant'],
    toolbarActions: ['booking_help', 'payment_guide', 'cancellation_policy'],
    autoSuggestions: false,
    voiceEnabled: false,
    position: 'center'
  },

  // Mobile-optimized configuration
  mobile: {
    adapters: ['HomepageAssistant', 'PlaceDetailAssistant'],
    toolbarActions: ['quick_chat', 'voice_search'],
    autoSuggestions: true,
    voiceEnabled: true,
    position: 'bottom-center',
    displayMode: 'compact'
  },

  // Admin dashboard configuration
  admin: {
    adapters: ['AdminDashboardAssistant', 'AnalyticsAssistant'],
    toolbarActions: ['analytics_help', 'user_insights', 'system_status'],
    autoSuggestions: false,
    voiceEnabled: false,
    position: 'bottom-left'
  }
};

// Quick setup function for common use cases
export const setupAITourism = (preset: keyof typeof AITourismPresets, customConfig?: any) => {
  const config = { ...AITourismPresets[preset], ...customConfig };
  return {
    ...config,
    ready: true,
    timestamp: new Date().toISOString()
  };
};

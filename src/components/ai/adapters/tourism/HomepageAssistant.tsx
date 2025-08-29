"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { AIAssistantProps, ToolbarAction, SuggestionAction, AssistantMode } from '../../types/AIAssistantTypes';
import { 
  MapPin, Search, Calendar, Compass, MessageSquare, Sparkles, Mountain, Camera,
  CloudRain, Shield, DollarSign, Route, Utensils, Car, Languages, 
  Heart, Clock, FileText, Phone, Thermometer, Umbrella, CreditCard,
  Map, Wifi, Hospital, AlertTriangle, Star, History
} from 'lucide-react';

interface HomepageAssistantProps {
  userName?: string;
  featuredPlaces?: any[];
  categories?: any[];
  onClose?: () => void;
}

const HomepageAssistant: React.FC<HomepageAssistantProps> = ({
  userName = 'Traveler',
  featuredPlaces = [],
  categories = [],
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are a travel AI assistant for Travel Tribe Smart Cities, helping ${userName} discover amazing destinations and plan their travel in Nepal.\n`;
    prompt += `Your goal is to help them explore places, understand local culture, plan trips, and provide practical travel advice.\n\n`;
    
    prompt += `Context about Nepal:\n`;
    prompt += `- Nepal is a landlocked country in South Asia, home to Mount Everest and rich cultural heritage\n`;
    prompt += `- Major attractions include Himalayan peaks, ancient temples, wildlife parks, and vibrant cities\n`;
    prompt += `- Popular activities: trekking, mountaineering, cultural tours, wildlife safaris, spiritual journeys\n`;
    prompt += `- Best seasons: October-November (clear mountain views), March-May (warm weather, rhododendrons)\n`;
    prompt += `- Currency: Nepalese Rupee (NPR)\n`;
    prompt += `- Languages: Nepali (official), English widely spoken in tourist areas\n\n`;
    
    if (featuredPlaces.length > 0) {
      prompt += `Currently Featured Places:\n`;
      prompt += featuredPlaces.map(place => `- ${place.name}: ${place.short_description || 'Explore this amazing destination'}`).join('\n');
      prompt += `\n\n`;
    }
    
    if (categories.length > 0) {
      prompt += `Available Categories:\n`;
      prompt += categories.map(cat => `- ${cat.name}: ${cat.description || 'Discover places in this category'}`).join('\n');
      prompt += `\n\n`;
    }
    
    prompt += `You can help with:\n`;
    prompt += `- Finding the perfect destinations based on interests and season\n`;
    prompt += `- Providing cultural insights and local customs\n`;
    prompt += `- Suggesting itineraries and travel tips\n`;
    prompt += `- Explaining visa requirements and practical information\n`;
    prompt += `- Recommending accommodations and local services\n`;
    prompt += `- Sharing safety tips and health considerations\n\n`;
    
    prompt += `Always provide practical, actionable advice and be encouraging about the incredible experiences Nepal offers!`;
    return prompt;
  }, [userName, featuredPlaces, categories]);

  const contentForAI = useMemo(() => {
    return `Nepal Tourism Homepage - User: ${userName}\nFeatured Places: ${featuredPlaces.length}\nCategories: ${categories.length}`;
  }, [userName, featuredPlaces, categories]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'overview',
      label: 'Overview',
      icon: <MapPin className="h-4 w-4" />,
      action: 'summary',
      tooltip: 'Get an overview of Nepal travel destinations'
    },
    {
      id: 'recommendations',
      label: 'Recommendations',
      icon: <Star className="h-4 w-4" />,
      action: 'recommendations',
      tooltip: 'Get personalized recommendations based on your interests',
      prompt: 'Give me personalized travel recommendations for Nepal based on different interests like adventure, culture, nature, and spirituality.'
    },
    {
      id: 'weather_info',
      label: 'Weather Guide',
      icon: <CloudRain className="h-4 w-4" />,
      action: 'weather',
      tooltip: 'Current weather conditions and seasonal travel advice',
      prompt: 'Provide detailed weather information for Nepal including seasonal patterns, what to expect in different regions, and how weather affects travel plans.'
    },
    {
      id: 'safety_guide',
      label: 'Safety & Emergency',
      icon: <Shield className="h-4 w-4" />,
      action: 'safety',
      tooltip: 'Essential safety information and emergency contacts',
      prompt: 'Provide comprehensive safety information for Nepal including emergency contacts, common safety concerns, health precautions, and what to do in emergencies.'
    },
    {
      id: 'budget_planning',
      label: 'Budget & Currency',
      icon: <DollarSign className="h-4 w-4" />,
      action: 'budget',
      tooltip: 'Budget planning and currency exchange information',
      prompt: 'Help me plan my budget for Nepal travel including costs for accommodation, food, transportation, activities, and currency exchange tips.'
    },
    {
      id: 'maps_navigation',
      label: 'Maps & Navigation',
      icon: <Map className="h-4 w-4" />,
      action: 'navigation',
      tooltip: 'Navigation tips and mapping information',
      prompt: 'Provide guidance on navigation in Nepal including maps, GPS usage, internet connectivity, and getting around different cities and regions.'
    },
    {
      id: 'transportation',
      label: 'Transportation',
      icon: <Car className="h-4 w-4" />,
      action: 'transport',
      tooltip: 'Transportation options and booking guidance',
      prompt: 'Explain all transportation options in Nepal including domestic flights, buses, taxis, rickshaws, and how to book and use them safely.'
    },
    {
      id: 'food_guide',
      label: 'Food & Dining',
      icon: <Utensils className="h-4 w-4" />,
      action: 'dining',
      tooltip: 'Local cuisine recommendations and dining tips',
      prompt: 'Guide me through Nepalese cuisine, must-try dishes, food safety tips, dietary restrictions, and best places to eat.'
    },
    {
      id: 'language_help',
      label: 'Language & Translation',
      icon: <Languages className="h-4 w-4" />,
      action: 'language',
      tooltip: 'Basic Nepali phrases and communication help',
      prompt: 'Teach me essential Nepali phrases for travelers, cultural communication tips, and how to overcome language barriers.'
    },
    {
      id: 'visa_documents',
      label: 'Visa & Documents',
      icon: <FileText className="h-4 w-4" />,
      action: 'documents',
      tooltip: 'Visa requirements and documentation guidance',
      prompt: 'Provide complete information about visa requirements, necessary documents, entry procedures, and permits needed for Nepal.'
    },
    {
      id: 'cultural_info',
      label: 'Culture Guide',
      icon: <Sparkles className="h-4 w-4" />,
      action: 'cultural_info',
      tooltip: 'Learn about Nepalese culture, customs, and traditions'
    },
    {
      id: 'trip_planning',
      label: 'Trip Planning',
      icon: <Calendar className="h-4 w-4" />,
      action: 'trip_planning',
      tooltip: 'Get comprehensive trip planning guidance for Nepal'
    },
    {
      id: 'history_interactions',
      label: 'History',
      icon: <History className="h-4 w-4" />,
      action: 'history',
      tooltip: 'Review previous travel advice and recommendations',
      prompt: 'Show me a summary of our previous conversations and the travel advice you\'ve given me for Nepal.'
    },
    {
      id: 'emergency_contacts',
      label: 'Emergency Info',
      icon: <Phone className="h-4 w-4" />,
      action: 'emergency',
      tooltip: 'Important emergency contacts and procedures',
      prompt: 'Provide all important emergency contact information for Nepal including police, medical, tourist helpline, and embassy contacts.'
    },
    {
      id: 'ask_ai',
      label: 'Ask AI',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask any questions about traveling in Nepal'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { 
      id: 'best_time_visit', 
      label: 'When is the best time to visit Nepal?', 
      icon: <Calendar className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'must_see_places', 
      label: 'What are the must-see places in Nepal?', 
      icon: <Mountain className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'visa_requirements', 
      label: 'What are the visa requirements?', 
      icon: <Search className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'trekking_advice', 
      label: 'Give me trekking advice for beginners', 
      icon: <Mountain className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'cultural_etiquette', 
      label: 'What should I know about local customs?', 
      icon: <Sparkles className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'photography_spots', 
      label: 'Best photography locations in Nepal', 
      icon: <Camera className="h-4 w-4" />, 
      action: 'chat' 
    }
  ], []);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="tourism_homepage"
      contentTitle="Nepal Travel Guide"
      initialMode="summary"
      systemPrompt={systemPrompt}
      enabledModes={['summary', 'explain', 'chat', 'trip_planning', 'cultural_info', 'preparation_guide']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default HomepageAssistant;

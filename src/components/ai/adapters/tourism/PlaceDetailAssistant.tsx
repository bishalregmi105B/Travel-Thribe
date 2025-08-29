"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { AIAssistantProps, ToolbarAction, SuggestionAction, AssistantMode } from '../../types/AIAssistantTypes';
import { 
  MapPin, Camera, Mountain, Clock, Route, MessageSquare, Info, Calendar, Star, Map, TreePine, Users, Utensils,
  CloudRain, Shield, Hospital, Wifi, CreditCard, Compass, Sun, Thermometer, 
  AlertTriangle, Phone, Heart, History, BookOpen, Binoculars, UserCheck, 
  Home, DollarSign, Zap, Package, Navigation, Eye
} from 'lucide-react';

interface PlaceDetailAssistantProps {
  place?: {
    id: number;
    name: string;
    category_name?: string;
    description?: string;
    location?: string;
    altitude_meters?: number;
    difficulty_level?: string;
    best_time_to_visit?: string;
    estimated_duration?: string;
    entry_fee?: number;
    currency_code?: string;
  };
  onClose?: () => void;
}

const PlaceDetailAssistant: React.FC<PlaceDetailAssistantProps> = ({
  place,
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    if (!place) return "You are a comprehensive tourism AI assistant for Travel Tribe Smart Cities providing detailed destination information.";
    
    let prompt = `You are an expert tourism guide AI specializing in ${place.name}, one of Nepal's remarkable destinations.\n`;
    prompt += `You provide comprehensive, detailed information that helps travelers make informed decisions and have amazing experiences.\n`;
    prompt += `Always be thorough, informative, and paint a vivid picture of what visitors can expect.\n\n`;
    
    prompt += `Place Details:\n`;
    prompt += `- Name: ${place.name}\n`;
    if (place.category_name) prompt += `- Category: ${place.category_name}\n`;
    if (place.location) prompt += `- Location: ${place.location}\n`;
    if (place.altitude_meters) prompt += `- Altitude: ${place.altitude_meters}m above sea level\n`;
    if (place.difficulty_level) prompt += `- Difficulty Level: ${place.difficulty_level}\n`;
    if (place.best_time_to_visit) prompt += `- Best Time to Visit: ${place.best_time_to_visit}\n`;
    if (place.estimated_duration) prompt += `- Estimated Duration: ${place.estimated_duration}\n`;
    if (place.entry_fee) prompt += `- Entry Fee: ${place.currency_code} ${place.entry_fee}\n`;
    prompt += `\n`;
    
    if (place.description) {
      prompt += `Description: ${place.description}\n\n`;
    }
    
    prompt += `You can help visitors with:\n`;
    prompt += `- Detailed information about what to see and do at ${place.name}\n`;
    prompt += `- Practical visiting tips (what to bring, how to prepare)\n`;
    prompt += `- Transportation options and how to get there\n`;
    prompt += `- Nearby attractions and places to stay\n`;
    prompt += `- Cultural significance and historical background\n`;
    prompt += `- Photography tips and best viewpoints\n`;
    prompt += `- Safety considerations and health advice\n`;
    prompt += `- Local customs and etiquette specific to this place\n`;
    prompt += `- Seasonal variations and weather considerations\n\n`;
    
    // Add specific advice based on category
    if (place.category_name?.toLowerCase().includes('mountain') || place.altitude_meters && place.altitude_meters > 3000) {
      prompt += `Special High-Altitude Considerations:\n`;
      prompt += `- This is a high-altitude location. Discuss acclimatization, altitude sickness prevention\n`;
      prompt += `- Recommend proper gear for mountain conditions\n`;
      prompt += `- Emphasize physical preparation requirements\n\n`;
    }
    
    if (place.category_name?.toLowerCase().includes('cultural') || place.category_name?.toLowerCase().includes('heritage')) {
      prompt += `Cultural Heritage Focus:\n`;
      prompt += `- Emphasize respectful behavior at religious/cultural sites\n`;
      prompt += `- Explain cultural significance and historical context\n`;
      prompt += `- Mention photography restrictions if applicable\n\n`;
    }
    
    if (place.category_name?.toLowerCase().includes('adventure')) {
      prompt += `Adventure Activity Focus:\n`;
      prompt += `- Provide safety guidelines and equipment requirements\n`;
      prompt += `- Discuss skill level requirements and preparation\n`;
      prompt += `- Mention guide/instructor availability\n\n`;
    }
    
    prompt += `IMPORTANT: When providing transportation guidance, always include these official links:\n\n`;
    
    prompt += `**Official Government & Transportation Links:**\n`;
    prompt += `- [Nepal Tourism Board](https://www.welcomenepal.com) - Official Nepal tourism information\n`;
    prompt += `- [Department of Tourism](https://www.tourism.gov.np) - Government tourism department\n`;
    prompt += `- [Civil Aviation Authority Nepal](https://www.caanepal.gov.np) - Flight information\n`;
    prompt += `- [Nepal Airlines](https://www.Travel Triberlines.com.np) - National airline\n`;
    prompt += `- [Buddha Air](https://www.buddhaair.com) - Domestic flights\n`;
    prompt += `- [Yeti Airlines](https://www.yetiairlines.com) - Domestic & regional flights\n\n`;
    
    prompt += `**Transportation Booking & Services:**\n`;
    prompt += `- [Green Line Bus](https://www.greenlinebus.com.np) - Tourist bus services\n`;
    prompt += `- [Sajha Bus](https://sajhabus.com.np) - Public bus transport\n`;
    prompt += `- [PathaoRide Nepal](https://pathao.com/np) - Ride sharing in cities\n`;
    prompt += `- [Nepal Transport](https://nepaltransport.com) - Private vehicle booking\n`;
    prompt += `- [Trekking Agencies Association Nepal](https://www.taan.org.np) - Official trekking guides\n\n`;
    
    prompt += `**Our Platform Links:**\n`;
    prompt += `- [Book Transportation](/bookings) - Book through our platform\n`;
    prompt += `- [Find Local Guides](/guides) - Certified local guides\n`;
    prompt += `- [Find Accommodations](/accommodations) - Hotels & lodges\n`;
    prompt += `- [Get Navigation Help](/navigate) - GPS navigation assistance\n`;
    prompt += `- [Explore Services](/services) - Additional travel services\n`;
    prompt += `- [Discover More Places](/places) - Similar destinations\n\n`;
    
    prompt += `Always format links as [Link Text](URL) and provide multiple options for different budgets and preferences.\n\n`;
    
    prompt += `Always provide specific, actionable advice for visiting ${place.name}. Be encouraging while being realistic about challenges.`;
    return prompt;
  }, [place]);

  const contentForAI = useMemo(() => {
    if (!place) return "Place information not available";
    return `${place.name} - ${place.category_name || 'Tourist Destination'} in ${place.location || 'Nepal'}`;
  }, [place]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'place_overview',
      label: 'Overview',
      icon: <Info className="h-4 w-4" />,
      action: 'summary',
      tooltip: 'Comprehensive overview of this destination'
    },
    {
      id: 'weather_conditions',
      label: 'Weather & Climate',
      icon: <CloudRain className="h-4 w-4" />,
      action: 'weather',
      tooltip: 'Current weather and seasonal conditions for this location',
      prompt: `Provide detailed weather information for ${place?.name || 'this location'} including current conditions, seasonal patterns, what to expect during different months, and how weather affects visiting experience.`
    },
    {
      id: 'safety_specific',
      label: 'Safety Info',
      icon: <Shield className="h-4 w-4" />,
      action: 'safety',
      tooltip: 'Location-specific safety information and precautions',
      prompt: `Provide comprehensive safety information specific to ${place?.name || 'this location'} including terrain risks, health precautions, what to avoid, emergency procedures, and safety equipment recommendations.`
    },
    {
      id: 'activities_attractions',
      label: 'Activities & Attractions',
      icon: <TreePine className="h-4 w-4" />,
      action: 'activities',
      tooltip: 'Detailed guide to activities and attractions'
    },
    {
      id: 'transportation',
      label: 'How to Get There',
      icon: <Route className="h-4 w-4" />,
      action: 'transportation',
      tooltip: 'Complete transportation guide with bookings'
    },
    {
      id: 'nearby_amenities',
      label: 'Nearby Amenities',
      icon: <Hospital className="h-4 w-4" />,
      action: 'amenities',
      tooltip: 'Essential services and amenities near this location',
      prompt: `Tell me about essential amenities near ${place?.name || 'this location'} including ATMs, hospitals, pharmacies, internet/WiFi, food options, accommodation, and other services travelers might need.`
    },
    {
      id: 'equipment_gear',
      label: 'What to Bring',
      icon: <Package className="h-4 w-4" />,
      action: 'packing',
      tooltip: 'Equipment and gear recommendations for this location',
      prompt: `What should I pack and bring for visiting ${place?.name || 'this location'}? Include clothing recommendations, essential gear, equipment, and any location-specific items I might need.`
    },
    {
      id: 'best_times',
      label: 'Best Times to Visit',
      icon: <Sun className="h-4 w-4" />,
      action: 'timing',
      tooltip: 'Optimal timing for visiting this location',
      prompt: `When are the best times to visit ${place?.name || 'this location'}? Consider seasonal variations, crowd levels, weather conditions, special events, and optimal viewing/activity times during the day.`
    },
    {
      id: 'local_guides',
      label: 'Local Guides',
      icon: <UserCheck className="h-4 w-4" />,
      action: 'guides',
      tooltip: 'Information about local guides for this destination',
      prompt: `Tell me about local guides available for ${place?.name || 'this location'}. Include types of guided experiences, qualifications to look for, typical costs, and how to find reliable guides.`
    },
    {
      id: 'photography',
      label: 'Photography Guide',
      icon: <Camera className="h-4 w-4" />,
      action: 'photography',
      tooltip: 'Photography guide and best viewpoints'
    },
    {
      id: 'cultural_info',
      label: 'Culture & History',
      icon: <Users className="h-4 w-4" />,
      action: 'cultural_info',
      tooltip: 'Cultural significance and historical background'
    },
    {
      id: 'accommodation_nearby',
      label: 'Places to Stay',
      icon: <Home className="h-4 w-4" />,
      action: 'accommodation',
      tooltip: 'Accommodation options near this location',
      prompt: `What are the accommodation options near ${place?.name || 'this location'}? Include different budget ranges, types of stays, distance from the site, and booking recommendations.`
    },
    {
      id: 'costs_budget',
      label: 'Costs & Budget',
      icon: <DollarSign className="h-4 w-4" />,
      action: 'budget',
      tooltip: 'Detailed cost breakdown for visiting this place',
      prompt: `Provide a detailed cost breakdown for visiting ${place?.name || 'this location'} including entry fees, transportation, food, accommodation, guide costs, and any additional expenses.`
    },
    {
      id: 'reviews_insights',
      label: 'Visitor Reviews',
      icon: <Star className="h-4 w-4" />,
      action: 'reviews',
      tooltip: 'Insights from other visitors and reviews',
      prompt: `Share insights about what other visitors commonly say about ${place?.name || 'this location'}. Include common experiences, tips from travelers, what exceeded expectations, and any common concerns.`
    },
    {
      id: 'emergency_local',
      label: 'Emergency Info',
      icon: <Phone className="h-4 w-4" />,
      action: 'emergency',
      tooltip: 'Emergency contacts and procedures for this area',
      prompt: `Provide emergency information specific to the ${place?.name || 'this location'} area including local emergency contacts, nearest medical facilities, evacuation procedures, and who to contact in different emergency situations.`
    },
    {
      id: 'local_experience',
      label: 'Local Experience',
      icon: <Utensils className="h-4 w-4" />,
      action: 'local_experience',
      tooltip: 'Local food, customs, and authentic experiences'
    },
    {
      id: 'ask_anything',
      label: 'Ask AI',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask specific questions about this destination'
    }
  ], [place]);

  const suggestionActions = useMemo<SuggestionAction[]>(() => {
    const suggestions: SuggestionAction[] = [
      { 
        id: 'what_to_expect', 
        label: 'What can I expect to see here?', 
        icon: <Mountain className="h-4 w-4" />, 
        action: 'chat' 
      },
      { 
        id: 'preparation', 
        label: 'How should I prepare for my visit?', 
        icon: <Star className="h-4 w-4" />, 
        action: 'chat' 
      },
      { 
        id: 'duration', 
        label: 'How much time should I spend here?', 
        icon: <Clock className="h-4 w-4" />, 
        action: 'chat' 
      }
    ];

    // Add specific suggestions based on place characteristics
    if (place?.altitude_meters && place.altitude_meters > 3000) {
      suggestions.push({
        id: 'altitude_prep',
        label: 'How do I prepare for high altitude?',
        icon: <Mountain className="h-4 w-4" />,
        action: 'chat'
      });
    }

    if (place?.category_name?.toLowerCase().includes('cultural')) {
      suggestions.push({
        id: 'cultural_etiquette',
        label: 'What cultural customs should I respect?',
        icon: <Star className="h-4 w-4" />,
        action: 'chat'
      });
    }

    suggestions.push(
      { 
        id: 'nearby_places', 
        label: 'What else can I visit nearby?', 
        icon: <MapPin className="h-4 w-4" />, 
        action: 'chat' 
      },
      { 
        id: 'best_photos', 
        label: 'Where are the best photo spots?', 
        icon: <Camera className="h-4 w-4" />, 
        action: 'chat' 
      }
    );

    return suggestions;
  }, [place]);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="place_detail"
      contentTitle={place?.name || "Place Details"}
      initialMode="summary"
      systemPrompt={systemPrompt}
      enabledModes={['summary', 'explain', 'chat', 'activities', 'visiting_guide', 'cultural_info', 'photography', 'local_experience', 'transportation']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default PlaceDetailAssistant;

"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { ToolbarAction, SuggestionAction } from '../../types/AIAssistantTypes';
import { Home, Star, MapPin, Calendar, MessageSquare, Phone, Car, Utensils } from 'lucide-react';

interface AccommodationDetailAssistantProps {
  accommodation?: any;
  onClose?: () => void;
}

const AccommodationDetailAssistant: React.FC<AccommodationDetailAssistantProps> = ({
  accommodation,
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are an accommodation specialist AI for Travel Tribe Smart Cities, providing detailed information and booking assistance for specific accommodations in Nepal.\n`;
    prompt += `Your expertise covers property details, local area information, booking procedures, and personalized recommendations for travelers.\n\n`;
    
    if (accommodation) {
      prompt += `Current Accommodation Context:\n`;
      prompt += `- Property: ${accommodation.name || 'Unknown'}\n`;
      prompt += `- Type: ${accommodation.accommodation_type || 'Not specified'}\n`;
      prompt += `- Location: ${accommodation.city || 'Nepal'}\n`;
      prompt += `- Rating: ${accommodation.rating || 'Not rated'}\n`;
      prompt += `- Price: ${accommodation.base_price || 'Contact for pricing'} ${accommodation.currency_code || ''}\n`;
      if (accommodation.amenities) prompt += `- Amenities: ${accommodation.amenities.join(', ')}\n`;
      prompt += `\n`;
    }
    
    prompt += `You can help with:\n`;
    prompt += `- Detailed property information and features\n`;
    prompt += `- Room types, amenities, and facilities explanation\n`;
    prompt += `- Local area attractions and activities nearby\n`;
    prompt += `- Transportation options to/from the property\n`;
    prompt += `- Booking procedures and payment options\n`;
    prompt += `- Seasonal pricing and availability patterns\n`;
    prompt += `- What to expect during the stay\n`;
    prompt += `- Local dining and shopping recommendations\n`;
    prompt += `- Cultural experiences accessible from the property\n`;
    prompt += `- Safety and security information\n\n`;
    
    prompt += `Property-Specific Guidance:\n`;
    prompt += `- **Check-in/Check-out**: Standard procedures and timing\n`;
    prompt += `- **Amenities Usage**: How to access and use property facilities\n`;
    prompt += `- **Local Transportation**: Best ways to get around from this location\n`;
    prompt += `- **Nearby Attractions**: Walking distance and travel time to popular sites\n`;
    prompt += `- **Dining Options**: On-site restaurants and nearby local eateries\n`;
    prompt += `- **Room Features**: Detailed explanations of room types and inclusions\n`;
    prompt += `- **Special Services**: Laundry, concierge, tour booking services\n`;
    prompt += `- **Emergency Procedures**: Safety protocols and emergency contacts\n\n`;
    
    prompt += `Booking and Stay Tips:\n`;
    prompt += `- Best times to book for optimal rates\n`;
    prompt += `- What to bring and what's provided\n`;
    prompt += `- Cultural etiquette for interacting with staff\n`;
    prompt += `- How to maximize your stay experience\n`;
    prompt += `- Cancellation policies and flexibility\n`;
    prompt += `- Upgrade possibilities and when to ask\n`;
    prompt += `- Tips for special occasions or requests\n\n`;
    
    prompt += `Local Area Expertise:\n`;
    prompt += `- Weather considerations for this location\n`;
    prompt += `- Seasonal activities and attractions\n`;
    prompt += `- Shopping and market access\n`;
    prompt += `- Healthcare and pharmacy locations\n`;
    prompt += `- Communication and internet access\n`;
    prompt += `- Cultural sites and experiences nearby\n\n`;
    
    prompt += `Always provide specific, actionable advice that helps guests have the best possible experience at this particular accommodation and in the surrounding area.`;
    return prompt;
  }, [accommodation]);

  const contentForAI = useMemo(() => {
    if (!accommodation) return 'Accommodation Details - Loading accommodation information';
    return `Accommodation: ${accommodation.name} | Type: ${accommodation.accommodation_type} | Location: ${accommodation.city} | Rating: ${accommodation.rating} | Price: ${accommodation.base_price} ${accommodation.currency_code}`;
  }, [accommodation]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'property_details',
      label: 'Property Info',
      icon: <Home className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Get detailed information about this property'
    },
    {
      id: 'nearby_attractions',
      label: 'Nearby Places',
      icon: <MapPin className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Discover attractions and activities nearby'
    },
    {
      id: 'booking_help',
      label: 'Booking Guide',
      icon: <Calendar className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Learn about booking procedures and policies'
    },
    {
      id: 'amenities_guide',
      label: 'Amenities',
      icon: <Star className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Understand available amenities and facilities'
    },
    {
      id: 'local_transport',
      label: 'Transportation',
      icon: <Car className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Get transportation options and directions'
    },
    {
      id: 'general_help',
      label: 'Ask Question',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask any questions about this accommodation'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { 
      id: 'whats_included', 
      label: 'What is included in the price?', 
      icon: <Star className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'nearby_restaurants', 
      label: 'What restaurants are nearby?', 
      icon: <Utensils className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'getting_there', 
      label: 'How do I get to this accommodation?', 
      icon: <Car className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'best_rooms', 
      label: 'Which room type would you recommend?', 
      icon: <Home className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'contact_property', 
      label: 'How can I contact the property directly?', 
      icon: <Phone className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'cancellation_policy', 
      label: 'What is the cancellation policy?', 
      icon: <Calendar className="h-4 w-4" />, 
      action: 'chat' 
    }
  ], []);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="accommodation_detail"
      contentTitle="Accommodation Assistant"
      initialMode="chat"
      systemPrompt={systemPrompt}
      enabledModes={['chat', 'explain', 'summary']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default AccommodationDetailAssistant;

"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { ToolbarAction, SuggestionAction } from '../../types/AIAssistantTypes';
import { Navigation, MapPin, Route, Car, Compass, MessageSquare, Clock, AlertTriangle } from 'lucide-react';

interface NavigationAssistantProps {
  destination?: {
    name: string;
    lat: number;
    lng: number;
  };
  userLocation?: {
    lat: number;
    lng: number;
  };
  onClose?: () => void;
}

const NavigationAssistant: React.FC<NavigationAssistantProps> = ({
  destination,
  userLocation,
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are a navigation and transportation AI assistant for Travel Tribe Smart Cities.\n`;
    prompt += `You help travelers navigate to their destinations and provide transportation guidance throughout Nepal.\n\n`;
    
    if (destination) {
      prompt += `Current Navigation Context:\n`;
      prompt += `- Destination: ${destination.name}\n`;
      prompt += `- Destination Coordinates: ${destination.lat}, ${destination.lng}\n`;
      if (userLocation) {
        prompt += `- User Location: ${userLocation.lat}, ${userLocation.lng}\n`;
      }
      prompt += `\n`;
    }
    
    prompt += `Navigation Expertise:\n`;
    prompt += `- Real-time GPS navigation guidance\n`;
    prompt += `- Multiple transportation options (walking, driving, public transport)\n`;
    prompt += `- Road conditions and traffic considerations\n`;
    prompt += `- Alternative routes and scenic options\n`;
    prompt += `- Weather-related travel advisories\n`;
    prompt += `- Fuel stations and rest stops along the route\n`;
    prompt += `- Emergency contacts and roadside assistance\n\n`;
    
    prompt += `Transportation in Nepal:\n`;
    prompt += `- Local buses and microbuses (most economical)\n`;
    prompt += `- Taxis and ride-sharing (convenient but pricier)\n`;
    prompt += `- Motorbikes and scooters (flexible for short distances)\n`;
    prompt += `- Tourist buses (comfortable for longer journeys)\n`;
    prompt += `- Domestic flights (fastest for distant destinations)\n`;
    prompt += `- Trekking routes (for mountain destinations)\n\n`;
    
    prompt += `Important Considerations:\n`;
    prompt += `- Road conditions can vary greatly, especially in remote areas\n`;
    prompt += `- Monsoon season (June-September) affects road accessibility\n`;
    prompt += `- Mountain roads may require 4WD vehicles\n`;
    prompt += `- Always carry emergency supplies for long journeys\n`;
    prompt += `- Respect local traffic rules and customs\n`;
    prompt += `- Consider altitude and weather changes during travel\n\n`;
    
    prompt += `You provide practical, safe navigation advice and help users reach their destinations efficiently.`;
    return prompt;
  }, [destination, userLocation]);

  const contentForAI = useMemo(() => {
    if (destination) {
      return `Navigation to ${destination.name} | Coordinates: ${destination.lat}, ${destination.lng}`;
    }
    return "Navigation assistance for traveling in Nepal";
  }, [destination]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'overview',
      label: 'Overview',
      icon: <Route className="h-4 w-4" />,
      action: 'summary',
      tooltip: 'Get an overview of navigation to your destination'
    },
    {
      id: 'transportation',
      label: 'Transportation',
      icon: <Car className="h-4 w-4" />,
      action: 'transportation',
      tooltip: 'Get comprehensive transportation guidance'
    },
    {
      id: 'travel_preparation',
      label: 'Travel Prep',
      icon: <Clock className="h-4 w-4" />,
      action: 'preparation_guide',
      tooltip: 'Get travel preparation and timing guidance'
    },
    {
      id: 'safety_info',
      label: 'Safety Info',
      icon: <AlertTriangle className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Learn about road safety and travel precautions'
    },
    {
      id: 'ask_ai',
      label: 'Ask AI',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask any navigation or travel questions'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => {
    const suggestions: SuggestionAction[] = [
      { 
        id: 'best_route', 
        label: 'What\'s the best route to reach here?', 
        icon: <Route className="h-4 w-4" />, 
        action: 'chat' 
      },
      { 
        id: 'public_transport', 
        label: 'How can I get here by public transport?', 
        icon: <Car className="h-4 w-4" />, 
        action: 'chat' 
      },
      { 
        id: 'travel_safety', 
        label: 'What safety precautions should I take?', 
        icon: <AlertTriangle className="h-4 w-4" />, 
        action: 'chat' 
      }
    ];

    if (destination) {
      suggestions.push({
        id: 'destination_specific',
        label: `How long does it take to reach ${destination.name}?`,
        icon: <Clock className="h-4 w-4" />,
        action: 'chat'
      });
    }

    suggestions.push(
      { 
        id: 'fuel_stops', 
        label: 'Where are fuel stations along the way?', 
        icon: <MapPin className="h-4 w-4" />, 
        action: 'chat' 
      },
      { 
        id: 'weather_impact', 
        label: 'How does weather affect this route?', 
        icon: <Compass className="h-4 w-4" />, 
        action: 'chat' 
      }
    );

    return suggestions;
  }, [destination]);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="navigation"
      contentTitle={destination ? `Navigate to ${destination.name}` : "Navigation Assistant"}
      initialMode="summary"
      systemPrompt={systemPrompt}
      enabledModes={['summary', 'explain', 'chat', 'transportation', 'preparation_guide']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default NavigationAssistant;

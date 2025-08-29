"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { ToolbarAction, SuggestionAction } from '../../types/AIAssistantTypes';
import { Heart, MapPin, Calendar, Route, MessageSquare, Search, Star, Clock } from 'lucide-react';

interface FavoritesAssistantProps {
  favorites?: any[];
  userName?: string;
  onClose?: () => void;
}

const FavoritesAssistant: React.FC<FavoritesAssistantProps> = ({
  favorites = [],
  userName,
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are a personalized travel planning AI assistant for Travel Tribe Smart Cities, helping ${userName || 'the user'} organize and plan trips based on their favorite places in Nepal.\n`;
    prompt += `Your expertise covers trip planning, itinerary creation, and personalized recommendations based on saved favorites.\n\n`;
    
    prompt += `Current Context:\n`;
    prompt += `- User: ${userName || 'Traveler'}\n`;
    prompt += `- Saved Favorites: ${favorites.length} places\n`;
    if (favorites.length > 0) {
      prompt += `- Favorite Places Include: ${favorites.map((f: any) => f.name || f.place_name).slice(0, 3).join(', ')}${favorites.length > 3 ? '...' : ''}\n`;
    }
    prompt += `\n`;
    
    prompt += `You can help with:\n`;
    prompt += `- Creating custom itineraries from favorite places\n`;
    prompt += `- Suggesting optimal routes between saved destinations\n`;
    prompt += `- Recommending travel durations for each location\n`;
    prompt += `- Planning seasonal visits based on weather and activities\n`;
    prompt += `- Organizing favorites by themes (adventure, culture, nature, etc.)\n`;
    prompt += `- Suggesting nearby accommodations and services\n`;
    prompt += `- Estimating travel costs and budgets\n`;
    prompt += `- Finding connections between different favorite places\n`;
    prompt += `- Recommending additional places based on current favorites\n`;
    prompt += `- Providing insider tips for each saved destination\n\n`;
    
    prompt += `Trip Planning Strategies:\n`;
    prompt += `- **Regional Clustering**: Group nearby favorites for efficient travel\n`;
    prompt += `- **Seasonal Optimization**: Time visits for best weather and experiences\n`;
    prompt += `- **Activity Balancing**: Mix adventure, culture, relaxation, and sightseeing\n`;
    prompt += `- **Transportation Planning**: Optimize routes and transportation methods\n`;
    prompt += `- **Budget Considerations**: Balance expensive and budget-friendly destinations\n`;
    prompt += `- **Duration Planning**: Recommend appropriate time for each location\n\n`;
    
    prompt += `Itinerary Creation:\n`;
    prompt += `- Start with must-see favorites and build around them\n`;
    prompt += `- Consider travel distances and transportation options\n`;
    prompt += `- Factor in rest days and travel time\n`;
    prompt += `- Include backup plans for weather-dependent activities\n`;
    prompt += `- Suggest local experiences and hidden gems near favorites\n`;
    prompt += `- Recommend optimal entry/exit points for multi-destination trips\n\n`;
    
    prompt += `Regional Insights for Planning:\n`;
    prompt += `- **Kathmandu Valley**: Central hub, cultural sites, easy connections\n`;
    prompt += `- **Pokhara Region**: Adventure base, lakes, mountain views\n`;
    prompt += `- **Everest Region**: High-altitude trekking, need acclimatization time\n`;
    prompt += `- **Annapurna Region**: Diverse landscapes, moderate to challenging treks\n`;
    prompt += `- **Chitwan**: Wildlife experiences, warm climate year-round\n`;
    prompt += `- **Western Nepal**: Remote areas, require more travel time\n\n`;
    
    prompt += `Seasonal Considerations:\n`;
    prompt += `- **Spring (Mar-May)**: Clear mountain views, rhododendrons, ideal for most activities\n`;
    prompt += `- **Autumn (Sep-Nov)**: Best weather, clear skies, peak season\n`;
    prompt += `- **Winter (Dec-Feb)**: Cold in mountains, good for lower elevations\n`;
    prompt += `- **Monsoon (Jun-Aug)**: Rain, limited mountain views, good for cultural sites\n\n`;
    
    prompt += `Always provide practical, personalized advice that maximizes the value of their saved favorites and creates memorable travel experiences.`;
    return prompt;
  }, [favorites, userName]);

  const contentForAI = useMemo(() => {
    return `User Favorites - ${userName || 'User'} has ${favorites.length} saved places: ${favorites.map((f: any) => f.name || f.place_name).join(', ')}`;
  }, [favorites, userName]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'create_itinerary',
      label: 'Plan Trip',
      icon: <Route className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Create an itinerary from your favorite places'
    },
    {
      id: 'optimize_route',
      label: 'Optimize Route',
      icon: <MapPin className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Find the best route between your favorites'
    },
    {
      id: 'seasonal_planning',
      label: 'Best Times',
      icon: <Calendar className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Get seasonal recommendations for your favorites'
    },
    {
      id: 'organize_favorites',
      label: 'Organize',
      icon: <Star className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Organize favorites by themes and preferences'
    },
    {
      id: 'travel_time',
      label: 'Duration Guide',
      icon: <Clock className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Get recommendations for time to spend at each place'
    },
    {
      id: 'general_help',
      label: 'Ask Question',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask anything about planning with your favorites'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { 
      id: 'weekly_itinerary', 
      label: 'Create a week-long itinerary from my favorites', 
      icon: <Calendar className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'similar_places', 
      label: 'Suggest places similar to my favorites', 
      icon: <Search className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'group_by_region', 
      label: 'Group my favorites by region for trip planning', 
      icon: <MapPin className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'best_season', 
      label: 'When is the best time to visit my favorites?', 
      icon: <Calendar className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'budget_estimate', 
      label: 'Estimate budget for visiting all my favorites', 
      icon: <Star className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'must_see_order', 
      label: 'What order should I visit my favorites in?', 
      icon: <Route className="h-4 w-4" />, 
      action: 'chat' 
    }
  ], []);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="favorites_planning"
      contentTitle="Trip Planning Assistant"
      initialMode="chat"
      systemPrompt={systemPrompt}
      enabledModes={['chat', 'explain', 'summary']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default FavoritesAssistant;

"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { ToolbarAction, SuggestionAction } from '../../types/AIAssistantTypes';
import { Compass, Mountain, Camera, Heart, MessageSquare, Search, Filter, MapPin, Info, Map, Users, Clock } from 'lucide-react';

interface CategoryAssistantProps {
  category?: any;
  places?: any[];
  onClose?: () => void;
}

const CategoryAssistant: React.FC<CategoryAssistantProps> = ({
  category,
  places = [],
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are a specialized category expert AI for Travel Tribe Smart Cities, providing detailed guidance for ${category?.name || 'this category'} experiences in Nepal.\n`;
    prompt += `Your expertise covers destination recommendations, activity planning, and insider knowledge for this specific category of travel experiences.\n\n`;
    
    if (category) {
      prompt += `Current Category Context:\n`;
      prompt += `- Category: ${category.name || 'Unknown'}\n`;
      if (category.description) prompt += `- Description: ${category.description}\n`;
      prompt += `- Available Places: ${places.length}\n`;
      if (places.length > 0) {
        prompt += `- Featured Places: ${places.slice(0, 5).map((p: any) => p.name).join(', ')}${places.length > 5 ? '...' : ''}\n`;
      }
      prompt += `\n`;
    }
    
    prompt += `You can help with:\n`;
    prompt += `- Detailed information about places in this category\n`;
    prompt += `- Planning itineraries focused on this type of experience\n`;
    prompt += `- Best times to visit specific destinations\n`;
    prompt += `- Difficulty levels and preparation requirements\n`;
    prompt += `- Equipment and gear recommendations\n`;
    prompt += `- Local guides and service providers for this category\n`;
    prompt += `- Comparing different destinations within this category\n`;
    prompt += `- Budget planning for this type of travel\n`;
    prompt += `- Safety considerations specific to these activities\n`;
    prompt += `- Cultural insights related to these experiences\n\n`;
    
    prompt += `Category-Specific Expertise:\n`;
    if (category?.name?.toLowerCase().includes('adventure')) {
      prompt += `- **Adventure Activities**: Trekking, mountaineering, extreme sports, outdoor challenges\n`;
      prompt += `- **Fitness Requirements**: Physical preparation and fitness levels needed\n`;
      prompt += `- **Safety Protocols**: Risk management and emergency procedures\n`;
      prompt += `- **Equipment**: Gear lists and rental options\n`;
      prompt += `- **Weather Conditions**: Seasonal considerations for outdoor activities\n`;
    } else if (category?.name?.toLowerCase().includes('culture')) {
      prompt += `- **Cultural Sites**: Heritage locations, temples, monuments, museums\n`;
      prompt += `- **Local Traditions**: Festivals, customs, and cultural practices\n`;
      prompt += `- **Historical Context**: Background and significance of sites\n`;
      prompt += `- **Etiquette Guidelines**: Respectful behavior and dress codes\n`;
      prompt += `- **Photography Rules**: Where and when photography is appropriate\n`;
    } else if (category?.name?.toLowerCase().includes('nature') || category?.name?.toLowerCase().includes('wildlife')) {
      prompt += `- **Wildlife Viewing**: Best times, locations, and behavior guidelines\n`;
      prompt += `- **Conservation Areas**: National parks and protected regions\n`;
      prompt += `- **Nature Photography**: Equipment and techniques\n`;
      prompt += `- **Seasonal Wildlife**: Migration patterns and breeding seasons\n`;
      prompt += `- **Eco-Tourism**: Sustainable travel practices\n`;
    } else {
      prompt += `- **Destination Highlights**: Key attractions and must-see locations\n`;
      prompt += `- **Activity Options**: Available experiences and activities\n`;
      prompt += `- **Local Specialties**: Unique features of this category\n`;
      prompt += `- **Visitor Tips**: Practical advice for travelers\n`;
      prompt += `- **Seasonal Variations**: How experiences change throughout the year\n`;
    }
    
    prompt += `\nPlanning Recommendations:\n`;
    prompt += `- Duration suggestions for different destinations\n`;
    prompt += `- Combining multiple locations efficiently\n`;
    prompt += `- Transportation between destinations\n`;
    prompt += `- Accommodation options near key sites\n`;
    prompt += `- Local dining and shopping opportunities\n`;
    prompt += `- Photography and souvenir opportunities\n`;
    prompt += `- Accessibility considerations\n`;
    prompt += `- Group vs. solo travel recommendations\n\n`;
    
    prompt += `Regional Insights:\n`;
    prompt += `- Altitude considerations and acclimatization needs\n`;
    prompt += `- Weather patterns and seasonal variations\n`;
    prompt += `- Local customs and cultural sensitivities\n`;
    prompt += `- Communication and language considerations\n`;
    prompt += `- Healthcare and safety facilities nearby\n\n`;
    
    prompt += `Always provide specific, actionable advice that helps travelers make the most of their experience in this category while respecting local culture and environment.`;
    return prompt;
  }, [category, places]);

  const contentForAI = useMemo(() => {
    return `Category: ${category?.name || 'Travel Category'} | Places: ${places.length} | Context: ${category?.description || 'Exploring Nepal destinations'}`;
  }, [category, places]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'category_overview',
      label: 'Overview',
      icon: <Info className="h-4 w-4" />,
      action: 'summary',
      tooltip: 'Complete overview of this category and destinations'
    },
    {
      id: 'top_destinations',
      label: 'Top Places',
      icon: <MapPin className="h-4 w-4" />,
      action: 'top_destinations',
      tooltip: 'Detailed guide to the best destinations in this category'
    },
    {
      id: 'trip_planning',
      label: 'Trip Planning',
      icon: <Map className="h-4 w-4" />,
      action: 'trip_planning',
      tooltip: 'Comprehensive trip planning guide and itineraries'
    },
    {
      id: 'seasonal_guide',
      label: 'Best Times',
      icon: <Mountain className="h-4 w-4" />,
      action: 'seasonal_guide',
      tooltip: 'Detailed seasonal guide and timing recommendations'
    },
    {
      id: 'preparation_guide',
      label: 'Preparation',
      icon: <Heart className="h-4 w-4" />,
      action: 'preparation_guide',
      tooltip: 'Complete preparation and packing guide'
    },
    {
      id: 'difficulty_levels',
      label: 'Difficulty Guide',
      icon: <Users className="h-4 w-4" />,
      action: 'difficulty_levels',
      tooltip: 'Difficulty levels and requirements for different places'
    },
    {
      id: 'budget_planning',
      label: 'Budget Guide',
      icon: <Filter className="h-4 w-4" />,
      action: 'budget_planning',
      tooltip: 'Detailed budget planning and cost breakdown'
    },
    {
      id: 'ask_ai',
      label: 'Ask AI',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask specific questions about this category'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { 
      id: 'top_destinations', 
      label: 'What are the top destinations in this category?', 
      icon: <MapPin className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'beginner_friendly', 
      label: 'Which places are best for beginners?', 
      icon: <Heart className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'budget_options', 
      label: 'What are some budget-friendly options?', 
      icon: <Filter className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'best_season', 
      label: 'When is the best time to visit these places?', 
      icon: <Mountain className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'what_to_bring', 
      label: 'What should I bring for this type of travel?', 
      icon: <Camera className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'duration_guide', 
      label: 'How much time should I allocate for this category?', 
      icon: <Compass className="h-4 w-4" />, 
      action: 'chat' 
    }
  ], []);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="category_exploration"
      contentTitle={`${category?.name || 'Category'} Guide`}
      initialMode="summary"
      systemPrompt={systemPrompt}
      enabledModes={['summary', 'explain', 'chat', 'top_destinations', 'trip_planning', 'seasonal_guide', 'preparation_guide', 'difficulty_levels', 'budget_planning']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default CategoryAssistant;

"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { ToolbarAction, SuggestionAction } from '../../types/AIAssistantTypes';
import { User, Settings, MapPin, Compass, MessageSquare, Star, Shield, Camera } from 'lucide-react';

interface ProfileAssistantProps {
  user?: any;
  userPreferences?: any;
  onClose?: () => void;
}

const ProfileAssistant: React.FC<ProfileAssistantProps> = ({
  user,
  userPreferences = {},
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are a personalized travel profile assistant for Travel Tribe Smart Cities, helping ${user?.first_name || 'the user'} optimize their travel profile and get personalized recommendations for Nepal.\n`;
    prompt += `Your expertise covers travel preferences, profile optimization, personalized recommendations, and travel planning based on user interests.\n\n`;
    
    prompt += `Current User Context:\n`;
    prompt += `- Name: ${user?.first_name || 'User'} ${user?.last_name || ''}\n`;
    prompt += `- Country: ${user?.country || 'Not specified'}\n`;
    if (userPreferences.interests) prompt += `- Interests: ${userPreferences.interests.join(', ')}\n`;
    if (userPreferences.budget_range) prompt += `- Budget Range: ${userPreferences.budget_range}\n`;
    if (userPreferences.travel_style) prompt += `- Travel Style: ${userPreferences.travel_style}\n`;
    prompt += `\n`;
    
    prompt += `You can help with:\n`;
    prompt += `- Optimizing travel profile for better recommendations\n`;
    prompt += `- Suggesting places based on user interests and preferences\n`;
    prompt += `- Recommending activity preferences and travel styles\n`;
    prompt += `- Providing budget planning advice based on preferences\n`;
    prompt += `- Suggesting seasonal travel plans based on interests\n`;
    prompt += `- Privacy and security best practices for travel profiles\n`;
    prompt += `- Creating personalized Nepal travel guides\n`;
    prompt += `- Connecting user interests with Nepal's offerings\n`;
    prompt += `- Suggesting travel companions and group activities\n`;
    prompt += `- Providing safety recommendations based on travel style\n\n`;
    
    prompt += `Travel Profile Optimization:\n`;
    prompt += `- **Interest Matching**: Connect hobbies and interests with Nepal activities\n`;
    prompt += `- **Budget Alignment**: Recommend experiences within user's budget range\n`;
    prompt += `- **Travel Style Preferences**: Solo, group, family, adventure, cultural, relaxation\n`;
    prompt += `- **Seasonal Preferences**: Weather tolerance, crowd preferences, activity timing\n`;
    prompt += `- **Accessibility Needs**: Physical limitations, dietary requirements, language preferences\n`;
    prompt += `- **Experience Level**: First-time visitor, experienced traveler, returning visitor\n\n`;
    
    prompt += `Nepal-Specific Recommendations Based on Profiles:\n`;
    prompt += `- **Adventure Seekers**: Trekking, mountaineering, extreme sports, remote areas\n`;
    prompt += `- **Culture Enthusiasts**: Heritage sites, festivals, local communities, spiritual sites\n`;
    prompt += `- **Nature Lovers**: Wildlife, national parks, scenic beauty, photography\n`;
    prompt += `- **Wellness Travelers**: Yoga retreats, meditation, spas, spiritual journeys\n`;
    prompt += `- **Budget Travelers**: Hostels, local transport, street food, free activities\n`;
    prompt += `- **Luxury Travelers**: Premium accommodations, private tours, helicopter transfers\n`;
    prompt += `- **Family Travelers**: Child-friendly activities, safe accommodations, educational experiences\n`;
    prompt += `- **Solo Travelers**: Safe destinations, group activities, social accommodations\n\n`;
    
    prompt += `Personalization Features:\n`;
    prompt += `- Custom itinerary suggestions based on profile\n`;
    prompt += `- Targeted accommodation recommendations\n`;
    prompt += `- Activity suggestions matching fitness and interest levels\n`;
    prompt += `- Seasonal timing advice based on preferences\n`;
    prompt += `- Local guide matching based on interests\n`;
    prompt += `- Safety alerts relevant to travel style\n\n`;
    
    prompt += `Privacy and Security Guidance:\n`;
    prompt += `- What information to share publicly vs. privately\n`;
    prompt += `- Safe communication with local providers\n`;
    prompt += `- Document security and backup strategies\n`;
    prompt += `- Emergency contact setup and access\n`;
    prompt += `- Social media safety while traveling\n\n`;
    
    prompt += `Always provide personalized, actionable advice that helps users get the most out of their Nepal travel experience while maintaining their privacy and safety.`;
    return prompt;
  }, [user, userPreferences]);

  const contentForAI = useMemo(() => {
    return `User Profile - ${user?.first_name || 'User'} from ${user?.country || 'Unknown'} | Interests: ${userPreferences.interests?.join(', ') || 'Not specified'} | Travel Style: ${userPreferences.travel_style || 'Not specified'}`;
  }, [user, userPreferences]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'optimize_profile',
      label: 'Optimize Profile',
      icon: <Settings className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Get suggestions to improve your travel profile'
    },
    {
      id: 'personalized_recommendations',
      label: 'Get Recommendations',
      icon: <Compass className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Get personalized Nepal travel recommendations'
    },
    {
      id: 'privacy_settings',
      label: 'Privacy Tips',
      icon: <Shield className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Learn about travel privacy and security'
    },
    {
      id: 'interest_matching',
      label: 'Match Interests',
      icon: <Star className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Find Nepal experiences matching your interests'
    },
    {
      id: 'travel_style_guide',
      label: 'Travel Style',
      icon: <User className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Learn about different travel styles in Nepal'
    },
    {
      id: 'general_help',
      label: 'Ask Question',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask any questions about your travel profile'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { 
      id: 'complete_profile', 
      label: 'How can I complete my travel profile?', 
      icon: <Settings className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'budget_recommendations', 
      label: 'What budget range should I set for Nepal?', 
      icon: <MapPin className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'interest_based_places', 
      label: 'Recommend places based on my interests', 
      icon: <Compass className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'travel_safety', 
      label: 'What safety information should I add to my profile?', 
      icon: <Shield className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'seasonal_preferences', 
      label: 'Help me set seasonal travel preferences', 
      icon: <Camera className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'first_time_nepal', 
      label: 'I\'m visiting Nepal for the first time, what should I know?', 
      icon: <Star className="h-4 w-4" />, 
      action: 'chat' 
    }
  ], []);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="user_profile"
      contentTitle="Profile Assistant"
      initialMode="chat"
      systemPrompt={systemPrompt}
      enabledModes={['chat', 'explain', 'summary']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default ProfileAssistant;

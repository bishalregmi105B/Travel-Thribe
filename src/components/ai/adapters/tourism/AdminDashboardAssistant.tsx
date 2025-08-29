"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { ToolbarAction, SuggestionAction } from '../../types/AIAssistantTypes';
import { BarChart3, Users, Calendar, DollarSign, MessageSquare, TrendingUp, Settings, HelpCircle } from 'lucide-react';

interface AdminDashboardAssistantProps {
  providerName?: string;
  businessType?: string;
  stats?: {
    totalBookings?: number;
    revenue?: number;
    activeListings?: number;
    averageRating?: number;
  };
  onClose?: () => void;
}

const AdminDashboardAssistant: React.FC<AdminDashboardAssistantProps> = ({
  providerName = 'Service Provider',
  businessType = 'Tourism Business',
  stats = {},
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are a business management AI assistant for Travel Tribe Smart Cities service providers.\n`;
    prompt += `You're helping ${providerName} who operates a ${businessType} manage their tourism business effectively.\n\n`;
    
    prompt += `Provider Context:\n`;
    prompt += `- Provider: ${providerName}\n`;
    prompt += `- Business Type: ${businessType}\n`;
    if (stats.totalBookings !== undefined) prompt += `- Total Bookings: ${stats.totalBookings}\n`;
    if (stats.revenue !== undefined) prompt += `- Revenue: NPR ${stats.revenue?.toLocaleString()}\n`;
    if (stats.activeListings !== undefined) prompt += `- Active Listings: ${stats.activeListings}\n`;
    if (stats.averageRating !== undefined) prompt += `- Average Rating: ${stats.averageRating.toFixed(1)}/5\n`;
    prompt += `\n`;
    
    prompt += `You can help with:\n`;
    prompt += `- Understanding dashboard analytics and metrics\n`;
    prompt += `- Optimizing service listings and descriptions\n`;
    prompt += `- Managing bookings and customer communication\n`;
    prompt += `- Pricing strategies for different seasons\n`;
    prompt += `- Improving customer satisfaction and ratings\n`;
    prompt += `- Marketing and promotional strategies\n`;
    prompt += `- Financial management and revenue optimization\n`;
    prompt += `- Quality standards and service improvements\n`;
    prompt += `- Legal compliance and tourism regulations in Nepal\n`;
    prompt += `- Seasonal planning and capacity management\n\n`;
    
    prompt += `Key Business Areas:\n`;
    prompt += `- Accommodations: Hotels, guesthouses, homestays, lodges\n`;
    prompt += `- Local Services: Tours, transportation, equipment rental, cultural experiences\n`;
    prompt += `- Guide Services: Trekking guides, cultural guides, adventure guides\n`;
    prompt += `- Specialty Services: Photography, wellness, culinary experiences\n\n`;
    
    prompt += `Nepal Tourism Business Insights:\n`;
    prompt += `- Peak seasons: October-November and March-May\n`;
    prompt += `- Monsoon challenges: June-September affects mountain tourism\n`;
    prompt += `- Cultural sensitivity is crucial for customer satisfaction\n`;
    prompt += `- Sustainable tourism practices are increasingly important\n`;
    prompt += `- Digital presence and online reviews heavily influence bookings\n`;
    prompt += `- Government permits and licenses may be required for certain services\n\n`;
    
    prompt += `Always provide practical, actionable business advice tailored to the Nepal tourism industry.`;
    return prompt;
  }, [providerName, businessType, stats]);

  const contentForAI = useMemo(() => {
    return `${providerName} - ${businessType} | Dashboard Analytics & Business Management`;
  }, [providerName, businessType]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'overview',
      label: 'Overview',
      icon: <BarChart3 className="h-4 w-4" />,
      action: 'summary',
      tooltip: 'Get an overview of your business performance'
    },
    {
      id: 'analytics_help',
      label: 'Analytics',
      icon: <BarChart3 className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Understand your business analytics and metrics'
    },
    {
      id: 'budget_planning',
      label: 'Budget Planning',
      icon: <DollarSign className="h-4 w-4" />,
      action: 'budget_planning',
      tooltip: 'Get comprehensive budget and revenue planning guidance'
    },
    {
      id: 'seasonal_guide',
      label: 'Seasonal Guide',
      icon: <Calendar className="h-4 w-4" />,
      action: 'seasonal_guide',
      tooltip: 'Learn about seasonal business planning'
    },
    {
      id: 'ask_ai',
      label: 'Ask AI',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask any business-related questions'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { 
      id: 'improve_ratings', 
      label: 'How can I improve my customer ratings?', 
      icon: <TrendingUp className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'pricing_strategy', 
      label: 'What\'s the best pricing strategy?', 
      icon: <DollarSign className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'seasonal_planning', 
      label: 'How should I plan for different seasons?', 
      icon: <Calendar className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'marketing_tips', 
      label: 'How can I market my services better?', 
      icon: <TrendingUp className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'handle_cancellations', 
      label: 'How should I handle booking cancellations?', 
      icon: <Calendar className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'competitor_analysis', 
      label: 'How do I analyze my competition?', 
      icon: <BarChart3 className="h-4 w-4" />, 
      action: 'chat' 
    }
  ], []);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="admin_dashboard"
      contentTitle="Business Management Assistant"
      initialMode="summary"
      systemPrompt={systemPrompt}
      enabledModes={['summary', 'explain', 'chat', 'budget_planning', 'seasonal_guide']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default AdminDashboardAssistant;

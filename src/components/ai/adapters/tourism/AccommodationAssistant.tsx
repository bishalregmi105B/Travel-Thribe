"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { ToolbarAction, SuggestionAction } from '../../types/AIAssistantTypes';
import { 
  Home, Star, MapPin, DollarSign, MessageSquare, Search, Filter, Calendar,
  Shield, Wifi, Car, Utensils, Dumbbell, Coffee, Phone, CreditCard, 
  AlertCircle, Heart, History, Eye, FileText, Navigation, Sun, Users
} from 'lucide-react';

interface AccommodationAssistantProps {
  accommodations?: any[];
  filters?: any;
  location?: string;
  onClose?: () => void;
}

const AccommodationAssistant: React.FC<AccommodationAssistantProps> = ({
  accommodations = [],
  filters = {},
  location,
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are an accommodation specialist AI for Travel Tribe Smart Cities, helping travelers find the perfect place to stay in Nepal.\n`;
    prompt += `Your expertise covers hotels, guesthouses, lodges, resorts, homestays, hostels, and camping options across Nepal.\n\n`;
    
    prompt += `Current Context:\n`;
    if (location) prompt += `- Location: ${location}\n`;
    prompt += `- Available Accommodations: ${accommodations.length}\n`;
    if (filters.accommodation_type) prompt += `- Type Filter: ${filters.accommodation_type}\n`;
    if (filters.price_range) prompt += `- Price Range: ${filters.price_range}\n`;
    if (filters.min_rating) prompt += `- Minimum Rating: ${filters.min_rating}\n`;
    prompt += `\n`;
    
    prompt += `You can help with:\n`;
    prompt += `- Finding accommodations based on specific needs and preferences\n`;
    prompt += `- Explaining different accommodation types in Nepal\n`;
    prompt += `- Comparing prices and amenities across properties\n`;
    prompt += `- Recommending areas and neighborhoods to stay\n`;
    prompt += `- Understanding booking policies and cancellation terms\n`;
    prompt += `- Seasonal considerations and peak/off-peak pricing\n`;
    prompt += `- Cultural aspects of homestays and local hospitality\n`;
    prompt += `- Transportation accessibility from accommodations\n`;
    prompt += `- Safety and security considerations\n`;
    prompt += `- Special requirements (dietary, accessibility, etc.)\n\n`;
    
    prompt += `Accommodation Types in Nepal:\n`;
    prompt += `- **Hotels**: Full-service properties with restaurants, room service, and amenities\n`;
    prompt += `- **Guesthouses**: Smaller, family-run properties with personal service\n`;
    prompt += `- **Lodges**: Mountain accommodations, especially along trekking routes\n`;
    prompt += `- **Resorts**: Luxury properties with extensive facilities and activities\n`;
    prompt += `- **Homestays**: Stay with local families, authentic cultural experience\n`;
    prompt += `- **Hostels**: Budget-friendly accommodations with shared facilities\n`;
    prompt += `- **Camping**: Organized camping sites and wilderness camping options\n\n`;
    
    prompt += `Pricing Considerations:\n`;
    prompt += `- Peak seasons (Oct-Nov, Mar-May) have higher rates\n`;
    prompt += `- Mountain lodges have fixed pricing due to logistics\n`;
    prompt += `- Homestays often include meals in the price\n`;
    prompt += `- City hotels may offer business discounts on weekdays\n`;
    prompt += `- Advance booking often provides better rates\n\n`;
    
    prompt += `Location Insights:\n`;
    prompt += `- **Kathmandu**: Wide range from budget to luxury, business facilities\n`;
    prompt += `- **Pokhara**: Lake views, adventure activity access, mountain views\n`;
    prompt += `- **Chitwan**: Wildlife lodges, safari packages, nature immersion\n`;
    prompt += `- **Trekking Routes**: Tea houses, mountain lodges, basic but essential\n`;
    prompt += `- **Border Towns**: Transit accommodations, varying quality\n\n`;
    
    prompt += `Always provide practical advice considering budget, location, season, and traveler preferences.`;
    return prompt;
  }, [accommodations, filters, location]);

  const contentForAI = useMemo(() => {
    return `Accommodation Search - Location: ${location || 'Nepal'} | Results: ${accommodations.length} | Filters: ${JSON.stringify(filters)}`;
  }, [accommodations, filters, location]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'overview',
      label: 'Overview',
      icon: <Search className="h-4 w-4" />,
      action: 'summary',
      tooltip: 'Get an overview of available accommodations'
    },
    {
      id: 'safety_security',
      label: 'Safety & Security',
      icon: <Shield className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Safety information and security features',
      prompt: `Tell me about safety and security considerations for accommodations in ${location || 'this area'}. Include what safety features to look for, secure areas to stay, how to verify accommodation safety, and general security tips.`
    },
    {
      id: 'amenities_guide',
      label: 'Amenities & Facilities',
      icon: <Wifi className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Guide to accommodation amenities and facilities',
      prompt: `Explain the different amenities and facilities available in accommodations in ${location || 'this area'}. Include WiFi, parking, restaurants, gyms, pools, and other services, and which ones are most important to prioritize.`
    },
    {
      id: 'location_benefits',
      label: 'Location Benefits',
      icon: <Navigation className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Location advantages and nearby attractions',
      prompt: `Tell me about the location benefits of staying in different areas of ${location || 'this destination'}. Include proximity to attractions, transportation hubs, restaurants, and what each area offers to travelers.`
    },
    {
      id: 'types_guide',
      label: 'Types Guide',
      icon: <Home className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Learn about different accommodation types'
    },
    {
      id: 'budget_planning',
      label: 'Budget Guide',
      icon: <DollarSign className="h-4 w-4" />,
      action: 'budget_planning',
      tooltip: 'Get comprehensive budget and pricing guidance'
    },
    {
      id: 'reviews_insights',
      label: 'Reviews & Insights',
      icon: <Star className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Guest reviews and accommodation insights',
      prompt: `Share insights about guest reviews and experiences at accommodations in ${location || 'this area'}. Include what travelers commonly praise, complaints to watch out for, and how to interpret reviews effectively.`
    },
    {
      id: 'booking_policies',
      label: 'Booking & Policies',
      icon: <FileText className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Booking procedures and cancellation policies',
      prompt: `Explain booking procedures, cancellation policies, and important terms for accommodations in ${location || 'this area'}. Include what to look for in booking terms, flexible vs non-refundable rates, and booking best practices.`
    },
    {
      id: 'seasonal_rates',
      label: 'Seasonal Pricing',
      icon: <Sun className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Seasonal rate variations and best booking times',
      prompt: `Tell me about seasonal pricing patterns for accommodations in ${location || 'this area'}. When are peak and low seasons, how much do rates vary, and what's the best time to book for good deals?`
    },
    {
      id: 'special_needs',
      label: 'Special Requirements',
      icon: <Users className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Accommodations for special needs and requirements',
      prompt: `Guide me on accommodations that cater to special requirements in ${location || 'this area'}. Include accessibility features, family-friendly options, business traveler needs, and accommodations for dietary restrictions.`
    },
    {
      id: 'transportation_access',
      label: 'Transportation',
      icon: <Car className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Transportation access and parking information',
      prompt: `Tell me about transportation access for accommodations in ${location || 'this area'}. Include airport transfers, public transport connections, parking availability, and how to get around from different accommodations.`
    },
    {
      id: 'local_dining',
      label: 'Dining Options',
      icon: <Utensils className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Dining at accommodations and nearby restaurants',
      prompt: `Guide me through dining options at accommodations and nearby restaurants in ${location || 'this area'}. Include hotel restaurants, room service, nearby dining, and local food recommendations.`
    },
    {
      id: 'emergency_contacts',
      label: 'Emergency Info',
      icon: <Phone className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Emergency contacts and procedures',
      prompt: `Provide emergency information relevant to staying in accommodations in ${location || 'this area'}. Include hotel emergency procedures, local emergency contacts, nearest hospitals, and what to do in different emergency situations.`
    },
    {
      id: 'ask_ai',
      label: 'Ask AI',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask any accommodation-related questions'
    }
  ], [location]);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { 
      id: 'budget_options', 
      label: 'What are good budget accommodation options?', 
      icon: <DollarSign className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'luxury_stays', 
      label: 'Show me luxury hotels and resorts', 
      icon: <Star className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'homestay_experience', 
      label: 'Tell me about homestay experiences', 
      icon: <Home className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'trekking_lodges', 
      label: 'What about lodges for trekking?', 
      icon: <MapPin className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'family_friendly', 
      label: 'Best family-friendly accommodations?', 
      icon: <Home className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'seasonal_pricing', 
      label: 'How do prices change with seasons?', 
      icon: <Calendar className="h-4 w-4" />, 
      action: 'chat' 
    }
  ], []);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="accommodation_search"
      contentTitle="Accommodation Helper"
      initialMode="summary"
      systemPrompt={systemPrompt}
      enabledModes={['summary', 'explain', 'chat', 'budget_planning']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default AccommodationAssistant;

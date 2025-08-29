"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { ToolbarAction, SuggestionAction } from '../../types/AIAssistantTypes';
import { 
  Settings, Camera, Car, Utensils, MessageSquare, Search, Star, Clock,
  Shield, DollarSign, Phone, FileText, Heart, Navigation, Users, 
  Smartphone, CreditCard, AlertTriangle, CheckCircle, Languages, MapPin, Calendar
} from 'lucide-react';

interface ServicesAssistantProps {
  services?: any[];
  filters?: any;
  location?: string;
  onClose?: () => void;
}

const ServicesAssistant: React.FC<ServicesAssistantProps> = ({
  services = [],
  filters = {},
  location,
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are a local services specialist AI for Travel Tribe Smart Cities, helping travelers find and book local services throughout Nepal.\n`;
    prompt += `Your expertise covers tours, transportation, cultural experiences, adventure activities, wellness services, and specialized local offerings.\n\n`;
    
    prompt += `Current Context:\n`;
    if (location) prompt += `- Location: ${location}\n`;
    prompt += `- Available Services: ${services.length}\n`;
    if (filters.service_type) prompt += `- Service Type: ${filters.service_type}\n`;
    if (filters.price_range) prompt += `- Price Range: ${filters.price_range}\n`;
    prompt += `\n`;
    
    prompt += `You can help with:\n`;
    prompt += `- Finding specific services based on interests and needs\n`;
    prompt += `- Explaining different types of local services available\n`;
    prompt += `- Comparing service providers and their offerings\n`;
    prompt += `- Understanding pricing structures and what's included\n`;
    prompt += `- Booking procedures and requirements\n`;
    prompt += `- Cultural etiquette for different services\n`;
    prompt += `- Seasonal availability and best times for services\n`;
    prompt += `- Safety considerations and certified providers\n`;
    prompt += `- Group booking options and customization\n`;
    prompt += `- Combining multiple services for complete experiences\n\n`;
    
    prompt += `Service Categories in Nepal:\n`;
    prompt += `- **Transportation**: Private cars, jeeps, buses, motorbikes, helicopter transfers\n`;
    prompt += `- **Adventure Tours**: Trekking, mountaineering, rafting, paragliding, bungee jumping\n`;
    prompt += `- **Cultural Experiences**: Heritage walks, cooking classes, local festivals, village tours\n`;
    prompt += `- **Wellness Services**: Yoga retreats, meditation, Ayurveda, spa treatments\n`;
    prompt += `- **Photography Services**: Professional shoots, drone photography, wedding photography\n`;
    prompt += `- **Equipment Rental**: Trekking gear, camping equipment, adventure sports gear\n`;
    prompt += `- **Food Services**: Local restaurants, catering, food tours, cooking experiences\n`;
    prompt += `- **Specialized Tours**: Wildlife safaris, bird watching, botanical tours, spiritual journeys\n\n`;
    
    prompt += `Booking Considerations:\n`;
    prompt += `- Advance booking recommended for peak seasons\n`;
    prompt += `- Weather dependency for outdoor activities\n`;
    prompt += `- Permit requirements for certain activities\n`;
    prompt += `- Group size limitations and minimum requirements\n`;
    prompt += `- Insurance coverage and liability considerations\n`;
    prompt += `- Payment methods and cancellation policies\n\n`;
    
    prompt += `Regional Specialties:\n`;
    prompt += `- **Kathmandu Valley**: Cultural tours, heritage sites, urban experiences\n`;
    prompt += `- **Pokhara**: Adventure sports, lake activities, mountain views\n`;
    prompt += `- **Chitwan**: Wildlife safaris, jungle activities, cultural programs\n`;
    prompt += `- **Everest Region**: High-altitude trekking, mountaineering, helicopter tours\n`;
    prompt += `- **Annapurna Region**: Diverse trekking, hot springs, cultural immersion\n\n`;
    
    prompt += `Always provide practical recommendations considering safety, authenticity, value for money, and cultural sensitivity.`;
    return prompt;
  }, [services, filters, location]);

  const contentForAI = useMemo(() => {
    return `Local Services Search - Location: ${location || 'Nepal'} | Results: ${services.length} | Filters: ${JSON.stringify(filters)}`;
  }, [services, filters, location]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'overview',
      label: 'Overview',
      icon: <Search className="h-4 w-4" />,
      action: 'summary',
      tooltip: 'Get an overview of available local services'
    },
    {
      id: 'service_reliability',
      label: 'Quality & Reliability',
      icon: <CheckCircle className="h-4 w-4" />,
      action: 'quality',
      tooltip: 'How to assess service quality and reliability',
      prompt: `Guide me on assessing the quality and reliability of local services in ${location || 'this area'}. Include how to identify trustworthy providers, red flags to avoid, and quality indicators to look for.`
    },
    {
      id: 'pricing_negotiation',
      label: 'Pricing & Payment',
      icon: <DollarSign className="h-4 w-4" />,
      action: 'pricing',
      tooltip: 'Service pricing and payment methods',
      prompt: `Explain pricing structures and payment methods for local services in ${location || 'this area'}. Include typical costs, negotiation tips, payment options, and how to avoid overcharging.`
    },
    {
      id: 'safety_precautions',
      label: 'Safety & Precautions',
      icon: <Shield className="h-4 w-4" />,
      action: 'safety',
      tooltip: 'Safety considerations when using local services',
      prompt: `Tell me about safety precautions when using local services in ${location || 'this area'}. Include what safety measures to look for, how to stay safe, and warning signs to be aware of.`
    },
    {
      id: 'service_types',
      label: 'Service Categories',
      icon: <Settings className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Learn about different types of local services'
    },
    {
      id: 'booking_procedures',
      label: 'Booking & Reservations',
      icon: <Calendar className="h-4 w-4" />,
      action: 'booking',
      tooltip: 'How to book and reserve local services',
      prompt: `Explain the booking procedures for local services in ${location || 'this area'}. Include how to make reservations, what information is needed, advance booking requirements, and cancellation policies.`
    },
    {
      id: 'communication',
      label: 'Communication Tips',
      icon: <Languages className="h-4 w-4" />,
      action: 'communication',
      tooltip: 'How to communicate with local service providers',
      prompt: `Help me communicate effectively with local service providers in ${location || 'this area'}. Include language tips, cultural communication styles, key phrases, and how to ensure clear understanding.`
    },
    {
      id: 'reviews_recommendations',
      label: 'Reviews & Recommendations',
      icon: <Star className="h-4 w-4" />,
      action: 'reviews',
      tooltip: 'Finding reviews and getting recommendations',
      prompt: `Guide me on finding reliable reviews and recommendations for local services in ${location || 'this area'}. Include where to find reviews, how to interpret them, and getting recommendations from locals.`
    },
    {
      id: 'emergency_services',
      label: 'Emergency Services',
      icon: <Phone className="h-4 w-4" />,
      action: 'emergency',
      tooltip: 'Essential emergency and urgent services',
      prompt: `Provide information about emergency and essential services in ${location || 'this area'}. Include medical services, emergency contacts, urgent repair services, and 24/7 available services.`
    },
    {
      id: 'digital_services',
      label: 'Digital & Tech Services',
      icon: <Smartphone className="h-4 w-4" />,
      action: 'digital',
      tooltip: 'Technology and digital service options',
      prompt: `Tell me about digital and technology services available in ${location || 'this area'}. Include internet services, mobile connectivity, tech support, and digital payment options.`
    },
    {
      id: 'transportation_services',
      label: 'Transportation',
      icon: <Car className="h-4 w-4" />,
      action: 'transport',
      tooltip: 'Transportation and mobility services',
      prompt: `Guide me through transportation services in ${location || 'this area'}. Include taxi services, car rentals, drivers, public transport options, and ride-sharing availability.`
    },
    {
      id: 'food_services',
      label: 'Food & Dining Services',
      icon: <Utensils className="h-4 w-4" />,
      action: 'dining',
      tooltip: 'Food delivery and dining services',
      prompt: `Explain food and dining services in ${location || 'this area'}. Include delivery options, catering services, special dietary accommodations, and local dining customs.`
    },
    {
      id: 'cultural_services',
      label: 'Cultural Etiquette',
      icon: <Heart className="h-4 w-4" />,
      action: 'cultural_info',
      tooltip: 'Cultural considerations for service interactions'
    },
    {
      id: 'tourist_specific',
      label: 'Tourist Services',
      icon: <Camera className="h-4 w-4" />,
      action: 'tourist_services',
      tooltip: 'Services specifically designed for tourists',
      prompt: `Tell me about services specifically designed for tourists in ${location || 'this area'}. Include tour services, tourist information centers, travel assistance, and services that cater to international visitors.`
    },
    {
      id: 'ask_ai',
      label: 'Ask AI',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask any questions about local services'
    }
  ], [location]);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { 
      id: 'adventure_services', 
      label: 'What adventure activities are available?', 
      icon: <Settings className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'cultural_experiences', 
      label: 'Show me authentic cultural experiences', 
      icon: <Utensils className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'transportation_options', 
      label: 'What transportation services are available?', 
      icon: <Car className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'photography_services', 
      label: 'I need photography services for my trip', 
      icon: <Camera className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'wellness_services', 
      label: 'What wellness and spa services are offered?', 
      icon: <Settings className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'service_combinations', 
      label: 'Can I combine multiple services in one package?', 
      icon: <Star className="h-4 w-4" />, 
      action: 'chat' 
    }
  ], []);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="local_services"
      contentTitle="Local Services Helper"
      initialMode="summary"
      systemPrompt={systemPrompt}
      enabledModes={['summary', 'explain', 'chat', 'cultural_info']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default ServicesAssistant;

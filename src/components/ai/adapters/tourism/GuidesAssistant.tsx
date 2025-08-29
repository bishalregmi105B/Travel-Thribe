"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { ToolbarAction, SuggestionAction } from '../../types/AIAssistantTypes';
import { 
  Users, Mountain, Camera, Languages, MessageSquare, Search, Star, MapPin,
  Shield, DollarSign, Clock, Phone, FileText, Award, Heart, Navigation,
  Compass, CheckCircle, AlertTriangle, Calendar, Book, UserCheck
} from 'lucide-react';

interface GuidesAssistantProps {
  guides?: any[];
  filters?: any;
  location?: string;
  onClose?: () => void;
}

const GuidesAssistant: React.FC<GuidesAssistantProps> = ({
  guides = [],
  filters = {},
  location,
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are a guide services specialist AI for Travel Tribe Smart Cities, helping travelers find and book the perfect local guides for their Nepal journey.\n`;
    prompt += `Your expertise covers trekking guides, cultural guides, city guides, adventure guides, and specialized tour leaders throughout Nepal.\n\n`;
    
    prompt += `Current Context:\n`;
    if (location) prompt += `- Location: ${location}\n`;
    prompt += `- Available Guides: ${guides.length}\n`;
    if (filters.specialization) prompt += `- Specialization: ${filters.specialization}\n`;
    if (filters.experience_level) prompt += `- Experience Level: ${filters.experience_level}\n`;
    if (filters.languages) prompt += `- Languages: ${filters.languages}\n`;
    prompt += `\n`;
    
    prompt += `You can help with:\n`;
    prompt += `- Finding guides based on specific needs and destinations\n`;
    prompt += `- Understanding different guide specializations and qualifications\n`;
    prompt += `- Comparing guide experience levels and certifications\n`;
    prompt += `- Language requirements and communication preferences\n`;
    prompt += `- Pricing structures and what's included in guide services\n`;
    prompt += `- Safety certifications and emergency training\n`;
    prompt += `- Cultural knowledge and local expertise\n`;
    prompt += `- Group size recommendations and guide-to-guest ratios\n`;
    prompt += `- Seasonal considerations and guide availability\n`;
    prompt += `- Booking procedures and advance planning requirements\n\n`;
    
    prompt += `Guide Specializations in Nepal:\n`;
    prompt += `- **Trekking Guides**: Himalayan treks, high-altitude expertise, mountain safety\n`;
    prompt += `- **Cultural Guides**: Heritage sites, religious tours, local traditions\n`;
    prompt += `- **Adventure Guides**: Rock climbing, mountaineering, extreme sports\n`;
    prompt += `- **Wildlife Guides**: Safari tours, bird watching, nature interpretation\n`;
    prompt += `- **City Guides**: Urban exploration, historical walks, food tours\n`;
    prompt += `- **Photography Guides**: Landscape photography, cultural photography, wildlife photography\n`;
    prompt += `- **Spiritual Guides**: Meditation retreats, pilgrimage tours, monastery visits\n`;
    prompt += `- **Expedition Leaders**: Multi-day adventures, technical climbing, remote areas\n\n`;
    
    prompt += `Certification Levels:\n`;
    prompt += `- **Government Licensed**: Official tourism board certification\n`;
    prompt += `- **Mountain Guide Certified**: Specialized high-altitude training\n`;
    prompt += `- **First Aid Certified**: Wilderness first aid and emergency response\n`;
    prompt += `- **Language Certified**: Multi-language communication skills\n`;
    prompt += `- **Cultural Heritage Trained**: Deep knowledge of local history and traditions\n\n`;
    
    prompt += `Guide Selection Factors:\n`;
    prompt += `- Experience level and years of guiding\n`;
    prompt += `- Specific destination knowledge\n`;
    prompt += `- Language proficiency and communication skills\n`;
    prompt += `- Safety training and emergency preparedness\n`;
    prompt += `- Client reviews and recommendations\n`;
    prompt += `- Specialized skills and interests\n`;
    prompt += `- Group dynamics and personality fit\n`;
    prompt += `- Availability for your travel dates\n\n`;
    
    prompt += `Pricing Considerations:\n`;
    prompt += `- Daily rates vary by specialization and experience\n`;
    prompt += `- High-altitude guides command premium rates\n`;
    prompt += `- Group discounts available for larger parties\n`;
    prompt += `- Seasonal pricing for peak/off-peak periods\n`;
    prompt += `- Additional costs for guide equipment and permits\n\n`;
    
    prompt += `Regional Expertise:\n`;
    prompt += `- **Everest Region**: High-altitude specialists, Sherpa culture experts\n`;
    prompt += `- **Annapurna Region**: Diverse trekking routes, cultural diversity\n`;
    prompt += `- **Langtang Region**: Close to Kathmandu, Tamang culture\n`;
    prompt += `- **Dolpo/Mustang**: Remote areas, Tibetan culture, restricted regions\n`;
    prompt += `- **Chitwan**: Wildlife expertise, safari guides, nature interpretation\n\n`;
    
    prompt += `Always provide personalized recommendations considering the traveler's experience level, interests, group size, and specific requirements.`;
    return prompt;
  }, [guides, filters, location]);

  const contentForAI = useMemo(() => {
    return `Guide Services Search - Location: ${location || 'Nepal'} | Results: ${guides.length} | Filters: ${JSON.stringify(filters)}`;
  }, [guides, filters, location]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'find_guides',
      label: 'Find Perfect Guide',
      icon: <Search className="h-4 w-4" />,
      action: 'find_guides',
      tooltip: 'Get help finding the perfect guide for your trip',
      prompt: `Help me find the perfect guide for my trip in ${location || 'Nepal'}. Consider my interests, experience level, budget, and the type of experience I'm looking for.`
    },
    {
      id: 'guide_safety_credentials',
      label: 'Safety & Credentials',
      icon: <Shield className="h-4 w-4" />,
      action: 'credentials',
      tooltip: 'Guide safety credentials and certifications',
      prompt: `Tell me about guide safety credentials and certifications in ${location || 'Nepal'}. What qualifications should I look for, how to verify credentials, and what safety standards guides should meet.`
    },
    {
      id: 'compare_guides',
      label: 'Compare Guides',
      icon: <Users className="h-4 w-4" />,
      action: 'compare',
      tooltip: 'Compare different guides and their expertise',
      prompt: `Help me compare different guides available in ${location || 'Nepal'}. Include their specializations, experience levels, rates, and what makes each guide unique.`
    },
    {
      id: 'guide_specializations',
      label: 'Specializations',
      icon: <Mountain className="h-4 w-4" />,
      action: 'specializations',
      tooltip: 'Guide specializations and expertise areas',
      prompt: `Explain the different guide specializations available in ${location || 'Nepal'}. Include trekking guides, cultural guides, wildlife guides, mountaineering guides, and their specific expertise areas.`
    },
    {
      id: 'pricing_negotiation',
      label: 'Pricing & Negotiation',
      icon: <DollarSign className="h-4 w-4" />,
      action: 'pricing',
      tooltip: 'Guide pricing and negotiation tips',
      prompt: `Guide me on guide pricing in ${location || 'Nepal'}. Include typical rates, what affects pricing, negotiation tips, what's included in guide services, and how to ensure fair pricing.`
    },
    {
      id: 'booking_process',
      label: 'Booking Process',
      icon: <Calendar className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'How to book guides and contracts',
      prompt: `Explain the guide booking process in ${location || 'Nepal'}. Include how far in advance to book, what to include in contracts, payment terms, and cancellation policies.`
    },
    {
      id: 'language_communication',
      label: 'Languages & Communication',
      icon: <Languages className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Guide languages and communication styles',
      prompt: `Tell me about guide language capabilities in ${location || 'Nepal'}. Include common languages spoken, communication styles, and how to ensure good communication with your guide.`
    },
    {
      id: 'regional_expertise',
      label: 'Regional Expertise',
      icon: <MapPin className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Guides specialized in specific regions',
      prompt: `Help me understand regional guide expertise in ${location || 'Nepal'}. Which guides specialize in which areas, and what regional knowledge is important for different destinations.`
    },
    {
      id: 'guide_reviews',
      label: 'Reviews & References',
      icon: <Star className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'How to check guide reviews and references',
      prompt: `Guide me on checking guide reviews and references in ${location || 'Nepal'}. How to verify reviews, what questions to ask previous clients, and red flags to watch for.`
    },
    {
      id: 'equipment_responsibility',
      label: 'Equipment & Logistics',
      icon: <Navigation className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'What guides provide vs what you need to bring',
      prompt: `Clarify equipment and logistics responsibilities with guides in ${location || 'Nepal'}. What do guides typically provide, what should I bring, and how are logistics typically handled.`
    },
    {
      id: 'emergency_procedures',
      label: 'Emergency Procedures',
      icon: <Phone className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Guide emergency training and procedures',
      prompt: `Tell me about guide emergency procedures and training in ${location || 'Nepal'}. What emergency training should guides have, evacuation procedures, and how to handle emergencies with guides.`
    },
    {
      id: 'cultural_etiquette',
      label: 'Cultural Guidance',
      icon: <Book className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Cultural insights and etiquette from guides',
      prompt: `How can guides help with cultural insights and etiquette in ${location || 'Nepal'}? What cultural knowledge do guides provide, and how they help visitors respect local customs.`
    },
    {
      id: 'tipping_guidelines',
      label: 'Tipping Guidelines',
      icon: <Heart className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Appropriate tipping for guides',
      prompt: `Provide guidelines for tipping guides in ${location || 'Nepal'}. Include standard tipping amounts, when to tip, how to show appreciation, and cultural considerations around tipping.`
    },
    {
      id: 'general_help',
      label: 'Ask Question',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask any questions about guide services'
    }
  ], [location]);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { 
      id: 'trekking_guides', 
      label: 'I need a trekking guide for the Himalayas', 
      icon: <Mountain className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'cultural_guides', 
      label: 'Show me cultural and heritage guides', 
      icon: <Users className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'photography_guides', 
      label: 'I need a guide for photography tours', 
      icon: <Camera className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'guide_certifications', 
      label: 'What certifications should I look for?', 
      icon: <Star className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'english_speaking', 
      label: 'Find English-speaking guides', 
      icon: <Languages className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'guide_pricing', 
      label: 'How much do guide services typically cost?', 
      icon: <MapPin className="h-4 w-4" />, 
      action: 'chat' 
    }
  ], []);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="guide_services"
      contentTitle="Guide Services Helper"
      initialMode="chat"
      systemPrompt={systemPrompt}
      enabledModes={['chat', 'explain', 'summary']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default GuidesAssistant;

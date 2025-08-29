"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../../core/AIAssistant';
import { ToolbarAction, SuggestionAction } from '../../types/AIAssistantTypes';
import { Calendar, CreditCard, HelpCircle, MessageSquare, Shield, Clock, AlertCircle } from 'lucide-react';

interface BookingAssistantProps {
  bookingType?: 'place_entry' | 'accommodation' | 'local_service' | 'guide_service';
  serviceName?: string;
  bookings?: any[];
  onClose?: () => void;
}

const BookingAssistant: React.FC<BookingAssistantProps> = ({
  bookingType = 'place_entry',
  serviceName,
  bookings = [],
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are a booking assistance AI for Travel Tribe Smart Cities, specialized in helping travelers with their reservations and bookings.\n`;
    prompt += `Your goal is to help users understand the booking process, payment options, cancellation policies, and resolve any booking-related issues.\n\n`;
    
    prompt += `Booking Context:\n`;
    if (serviceName) prompt += `- Current Service: ${serviceName}\n`;
    prompt += `- Booking Type: ${bookingType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}\n`;
    prompt += `- User's Bookings: ${bookings.length} total bookings\n\n`;
    
    prompt += `You can help with:\n`;
    prompt += `- Explaining the booking process step by step\n`;
    prompt += `- Payment methods and security (eSewa, PayPal, wallet payments)\n`;
    prompt += `- Cancellation and refund policies\n`;
    prompt += `- Booking modifications and changes\n`;
    prompt += `- Understanding booking confirmations and vouchers\n`;
    prompt += `- Troubleshooting payment issues\n`;
    prompt += `- Group booking arrangements\n`;
    prompt += `- Special requirements and requests\n`;
    prompt += `- Travel insurance recommendations\n\n`;
    
    // Add specific guidance based on booking type
    switch (bookingType) {
      case 'place_entry':
        prompt += `Place Entry Booking Specifics:\n`;
        prompt += `- Entry tickets are typically valid for same-day use\n`;
        prompt += `- Consider weather conditions and seasonal access\n`;
        prompt += `- Some places may have visitor limits or require advance booking\n`;
        prompt += `- Entry fees may vary for locals vs. international visitors\n\n`;
        break;
        
      case 'accommodation':
        prompt += `Accommodation Booking Specifics:\n`;
        prompt += `- Check-in/check-out times and policies\n`;
        prompt += `- Room availability and seasonal pricing\n`;
        prompt += `- Amenities included (WiFi, meals, parking, etc.)\n`;
        prompt += `- Proximity to main attractions and transportation\n\n`;
        break;
        
      case 'local_service':
        prompt += `Local Service Booking Specifics:\n`;
        prompt += `- Service duration and scheduling flexibility\n`;
        prompt += `- Equipment and materials included\n`;
        prompt += `- Meeting points and pickup arrangements\n`;
        prompt += `- Weather-dependent service considerations\n\n`;
        break;
        
      case 'guide_service':
        prompt += `Guide Service Booking Specifics:\n`;
        prompt += `- Guide expertise and language preferences\n`;
        prompt += `- Itinerary customization options\n`;
        prompt += `- Group size limitations\n`;
        prompt += `- Equipment and permits included in guide service\n\n`;
        break;
    }
    
    prompt += `Important Policies:\n`;
    prompt += `- All bookings require valid contact information\n`;
    prompt += `- Payment confirmation is required to secure bookings\n`;
    prompt += `- Cancellation policies vary by service type and timing\n`;
    prompt += `- Travel insurance is recommended for all bookings\n`;
    prompt += `- Special dietary or accessibility requirements should be mentioned during booking\n\n`;
    
    prompt += `Always provide clear, helpful guidance and be empathetic to any booking concerns or issues.`;
    return prompt;
  }, [bookingType, serviceName, bookings]);

  const contentForAI = useMemo(() => {
    return `Booking Management - Type: ${bookingType} | Service: ${serviceName || 'Various'} | Total Bookings: ${bookings.length}`;
  }, [bookingType, serviceName, bookings]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'overview',
      label: 'Overview',
      icon: <Calendar className="h-4 w-4" />,
      action: 'summary',
      tooltip: 'Get an overview of the booking process'
    },
    {
      id: 'booking_guide',
      label: 'Booking Guide',
      icon: <Calendar className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Learn about the detailed booking process'
    },
    {
      id: 'policies',
      label: 'Policies',
      icon: <AlertCircle className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Understand cancellation and refund policies'
    },
    {
      id: 'security_info',
      label: 'Security',
      icon: <Shield className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Learn about booking security and data protection'
    },
    {
      id: 'ask_ai',
      label: 'Ask AI',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask any booking-related questions'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { 
      id: 'payment_methods', 
      label: 'What payment methods are accepted?', 
      icon: <CreditCard className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'cancellation_terms', 
      label: 'What are the cancellation terms?', 
      icon: <AlertCircle className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'booking_confirmation', 
      label: 'How do I confirm my booking?', 
      icon: <Shield className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'modify_booking', 
      label: 'Can I modify my booking?', 
      icon: <Calendar className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'group_booking', 
      label: 'How do group bookings work?', 
      icon: <HelpCircle className="h-4 w-4" />, 
      action: 'chat' 
    },
    { 
      id: 'booking_issues', 
      label: 'I\'m having trouble with my booking', 
      icon: <AlertCircle className="h-4 w-4" />, 
      action: 'chat' 
    }
  ], []);

  return (
    <AIAssistant
      content={contentForAI}
      contentType="booking_management"
      contentTitle="Booking Helper"
      initialMode="summary"
      systemPrompt={systemPrompt}
      enabledModes={['chat', 'explain', 'summary']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default BookingAssistant;

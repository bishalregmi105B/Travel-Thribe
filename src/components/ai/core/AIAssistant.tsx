"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';

import aiService, { ChatMessage } from '@/lib/ai-service';
import { Maximize2, Minimize2, X, Clipboard, Bot, Info, PencilRuler, Zap, MessageCircle, Book, Volume1, Pause, RefreshCw } from 'lucide-react';

// shadcn/ui components haru import gareko
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { API } from '@/config';


import FloatingSelectionToolbar from '../toolbar/FloatingSelectionToolbar';
import SimpleAutoSuggestionBubble from '../toolbar/SimpleAutoSuggestionBubble';
import ChatInterface from '../chat/ChatInterface';
import AIContentDisplay from '../content/AIContentDisplay';

import { processResponseChunk, processCompleteResponse, cleanErrorPatterns } from '../utils/responseProcessor';

import { useAISelection } from '../hooks/useAISelection';
import { useAIChat } from '../hooks/useAIChat';

import { AIAssistantProps, AssistantMode, ToolbarAction } from '../types/AIAssistantTypes';

import '../styles/scrollbar.css';
import '../styles/smooth-scroll.css';
import { apiClient } from '@/lib/api';

  
const AIAssistant: React.FC<AIAssistantProps> = ({
  content,
  contentType,
  contentTitle,
  initialMode = 'summary',
  systemPrompt,
  enabledModes = ['summary', 'explain', 'quiz', 'expand', 'chat'],
  customActions = [],
  toolbarActions = [],
  suggestionActions = [],
  onClose
}) => {
  // State hooks haru
  const [isVisible, setIsVisible] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isChatMaximized, setIsChatMaximized] = useState(false);
  const [mode, setMode] = useState<AssistantMode>(initialMode);
  const [aiResponse, setAIResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState('');
  
  // Speech sanga related state
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState(() => {
    if (typeof document !== 'undefined') {
      const part = document.cookie.split(';').find(c => c.trim().startsWith('ai_selected_voice='));
      if (part) {
        try {
          const v = decodeURIComponent(part.split('=')[1]);
          if (v) return v;
        } catch {}
      }
    }
    return 'nova';
  });
  const [selectedLanguage, setSelectedLanguage] = useState<'en-US' | 'ne-NP' | 'hi-IN' | 'zh-CN'>(() => {
    if (typeof document !== 'undefined') {
      const part = document.cookie.split(';').find(c => c.trim().startsWith('ai_selected_language='));
      if (part) {
        try {
          const v = decodeURIComponent(part.split('=')[1]);
          const allowed = ['en-US', 'ne-NP', 'hi-IN', 'zh-CN'] as const;
          if ((allowed as readonly string[]).includes(v)) return v as typeof allowed[number];
        } catch {}
      }
    }
    return 'en-US';
  });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Aba hami toolbar matra use garne bhayera tabActions lai hatayo
  const finalToolbarActions = useMemo(() => {
    // Yadi toolbar actions provide gareko chaina bhane, enabled modes ko adhar ma default actions create garne
    if (!toolbarActions || toolbarActions.length === 0) {
      const defaultActions: ToolbarAction[] = [];
      
      if (enabledModes.includes('summary')) {
        defaultActions.push({
          id: 'summary',
          label: 'Summary',
          icon: <Book className="h-4 w-4" />,
          action: 'summary',
          tooltip: 'Generate a summary'
        });
      }
      
      if (enabledModes.includes('explain')) {
        defaultActions.push({
          id: 'explain',
          label: 'Explain',
          icon: <Info className="h-4 w-4" />,
          action: 'explain',
          tooltip: 'Explain concepts'
        });
      }
      
      if (enabledModes.includes('quiz')) {
        defaultActions.push({
          id: 'quiz',
          label: 'Quiz',
          icon: <PencilRuler className="h-4 w-4" />,
          action: 'quiz',
          tooltip: 'Generate quiz questions'
        });
      }
      
      if (enabledModes.includes('expand')) {
        defaultActions.push({
          id: 'expand',
          label: 'Expand',
          icon: <Zap className="h-4 w-4" />,
          action: 'expand',
          tooltip: 'Expand on this topic'
        });
      }
      
      if (enabledModes.includes('chat')) {
        defaultActions.push({
          id: 'chat',
          label: 'Chat',
          icon: <MessageCircle className="h-4 w-4" />,
          action: 'chat',
          tooltip: 'Chat about this content'
        });
      }
      
      return defaultActions;
    }
    
    return toolbarActions;
  }, [enabledModes, toolbarActions]);
  

  
  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Default system prompt based on content type
  const defaultSystemPrompt = `You are an AI learning assistant helping with ${contentType} titled "${contentTitle}". 
    Provide concise, accurate information related to this ${contentType}. If you're unsure of something, 
    acknowledge that. Use markdown formatting for better readability when appropriate.`;
  
  // Use custom hooks for selection and chat
  const { 
    selectedText,
    selectionPosition,
    isToolbarVisible,
    isAutoBubbleVisible,
    handleSelection,
    clearSelection
  } = useAISelection();
  
  const {
    chatMessages,
    chatInput,
    setChatInput,
    addUserMessage,
    addAssistantMessage,
    handleChatSubmit,
    resetChat
  } = useAIChat(systemPrompt || defaultSystemPrompt, contentType);
  
  // Initialize AI assistant when component mounts
  useEffect(() => {
    initializeAIAssistant();
    
    // Add event listener for text selection
    document.addEventListener('mouseup', handleSelection);
    
    return () => {
      document.removeEventListener('mouseup', handleSelection);
    };
  }, []);

  // Cookie helpers
  const setCookie = useCallback((name: string, value: string, days: number) => {
    try {
      const date = new Date();
      date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
      const expires = `expires=${date.toUTCString()}`;
      document.cookie = `${name}=${encodeURIComponent(value)}; ${expires}; path=/`;
    } catch (e) {
      // Ignore cookie errors silently
    }
  }, []);

  const getCookie = useCallback((name: string): string | null => {
    try {
      const nameEQ = name + '=';
      const ca = document.cookie.split(';');
      for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
      }
    } catch (e) {
      // Ignore cookie errors silently
    }
    return null;
  }, []);

  // Load persisted preferences
  useEffect(() => {
    try {
      const savedLang = getCookie('ai_selected_language');
      const allowedLangs = ['en-US', 'ne-NP', 'hi-IN', 'zh-CN'] as const;
      if (savedLang && (allowedLangs as readonly string[]).includes(savedLang)) {
        setSelectedLanguage(savedLang as typeof allowedLangs[number]);
      }
      const savedVoice = getCookie('ai_selected_voice');
      if (savedVoice && typeof savedVoice === 'string') {
        setSelectedVoice(savedVoice);
      }
    } catch (e) {
      // ignore
    }
  }, [getCookie]);

  // Persist preferences
  useEffect(() => {
    setCookie('ai_selected_language', selectedLanguage, 365);
  }, [selectedLanguage, setCookie]);

  useEffect(() => {
    setCookie('ai_selected_voice', selectedVoice, 365);
  }, [selectedVoice, setCookie]);
  
  // Handle document click to prevent toolbar from disappearing when clicked
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      // Prevent toolbar from disappearing when clicked
      const target = e.target as HTMLElement;
      if (target.closest('.ai-toolbar') || target.closest('.ai-suggestion-bubble')) {
        e.stopPropagation();
      }
    };
    
    document.addEventListener('click', handleDocumentClick, true);
    
    return () => {
      document.removeEventListener('click', handleDocumentClick, true);
    };
  }, []);
  
  const initializeAIAssistant = useCallback(() => {
    // Delayed appearance for better UX
    setTimeout(() => {
      setIsVisible(true);
    }, 300);
    
    // Generate initial content based on the initialMode
    if (initialMode === 'summary') {
      generateSummary();
    } else if (initialMode === 'explain') {
      explainConcept();
    }
    
    // Generate suggested questions based on content
    generateFollowUpQuestions();
  }, [content, contentType, initialMode]);
  
  // Generate follow-up questions based on content
  const generateFollowUpQuestions = useCallback(async () => {
    try {
      await aiService.getCompletion(
        `Generate 3 concise questions about this educational content: "${content ? content.substring(0, 1000) : 'No content available'}...". Return only the questions in a JSON array format.`
      , { language: selectedLanguage });
      // These could be used for suggestions
    } catch (error) {
      console.error("Error generating follow-up questions:", error);
    }
  }, [content, selectedLanguage]);
  
  // Assistant visibility toggles
  const toggleAssistant = useCallback(() => {
    if (isVisible) {
      // Animate out
      setIsVisible(false);
      setTimeout(() => {
        if (onClose) onClose();
      }, 300);
    } else {
      setIsVisible(true);
    }
  }, [isVisible, onClose]);
  
  const closeAssistant = useCallback(() => {
    toggleAssistant();
  }, [toggleAssistant]);
  
  const toggleMinimize = useCallback(() => {
    setIsMinimized(!isMinimized);
  }, [isMinimized]);
  
  const toggleChatMaximize = useCallback(() => {
    setIsChatMaximized(!isChatMaximized);
  }, [isChatMaximized]);
  
  // AI action functions
  const generateSummary = useCallback(async () => {
    if (!enabledModes.includes('summary')) return;
    
    setMode('summary');
    setIsLoading(true);
    //setStreamingResponse('');
    setAIResponse('');
    
    try {
      await aiService.getCompletionStream(
        `Summarize the following educational content in a clear and concise manner: \n\n"${content || 'No content available'}"`,
        {
          onStart: () => {
            setStreamingResponse('Generating summary...');
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => processResponseChunk(prev, chunk));
          },
          onComplete: (fullResponse: string) => {
            //setAIResponse(processCompleteResponse(fullResponse));
            setIsLoading(false);
            ////setStreamingResponse('');
          },
          onError: (err: any) => {
            console.error("Error generating summary:", err);
            setAIResponse(`Error generating summary: ${cleanErrorPatterns(err.toString())}`);
            setIsLoading(false);
            //setStreamingResponse('');
          }
        },
        { language: selectedLanguage }
      );
    } catch (error) {
      console.error("Error in summary generation:", error);
      setAIResponse(`Error: ${cleanErrorPatterns(error?.toString() || 'Unknown error')}`);
      setIsLoading(false);
      //setStreamingResponse('');
    }
  }, [content, enabledModes, selectedLanguage]);
  
  const explainConcept = useCallback(async () => {
    if (!enabledModes.includes('explain')) return;
    
    setMode('explain');
    setIsLoading(true);
    //setStreamingResponse('');
    setAIResponse('');
    
    try {
      await aiService.getCompletionStream(
        `Explain the key concepts and ideas in the following ${contentType}: \n\n"${content || 'No content available'}"`,
        {
          onStart: () => {
            setStreamingResponse('Generating explanation...');
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => processResponseChunk(prev, chunk));
          },
          onComplete: (fullResponse: string) => {
            //setAIResponse(processCompleteResponse(fullResponse));
            setIsLoading(false);
            // //setStreamingResponse('');
          },
          onError: (err: any) => {
            console.error("Error generating explanation:", err);
            setAIResponse(`Error generating explanation: ${cleanErrorPatterns(err.toString())}`);
            setIsLoading(false);
            //setStreamingResponse('');
          }
        },
        { language: selectedLanguage }
      );
    } catch (error) {
      console.error("Error in explanation generation:", error);
      setAIResponse(`Error: ${cleanErrorPatterns(error?.toString() || 'Unknown error')}`);
      setIsLoading(false);
      //setStreamingResponse('');
    }
  }, [content, contentType, enabledModes, selectedLanguage]);
  
  const generateQuiz = useCallback(async () => {
    if (!enabledModes.includes('quiz')) return;
    
    setMode('quiz');
    setIsLoading(true);
    //setStreamingResponse('');
    setAIResponse('');
    
    try {
      await aiService.getCompletionStream(
        `Generate a 3-question quiz with answers based on this ${contentType}: \n\n"${content || 'No content available'}"`,
        {
          onStart: () => {
            setStreamingResponse('Generating quiz...');
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => processResponseChunk(prev, chunk));
          },
          onComplete: (fullResponse: string) => {
            //setAIResponse(processCompleteResponse(fullResponse));
            setIsLoading(false);
            ////setStreamingResponse('');
          },
          onError: (err: any) => {
            console.error("Error generating quiz:", err);
            setAIResponse(`Error generating quiz: ${cleanErrorPatterns(err.toString())}`);
            setIsLoading(false);
            //setStreamingResponse('');
          }
        },
        { language: selectedLanguage }
      );
    } catch (error) {
      console.error("Error in quiz generation:", error);
      setAIResponse(`Error: ${cleanErrorPatterns(error?.toString() || 'Unknown error')}`);
      setIsLoading(false);
      //setStreamingResponse('');
    }
  }, [content, contentType, enabledModes, selectedLanguage]);
  
  const expandContent = useCallback(async () => {
    if (!enabledModes.includes('expand')) return;
    
    setMode('expand');
    setIsLoading(true);
    //setStreamingResponse('');
    setAIResponse('');
    
    try {
      await aiService.getCompletionStream(
        `Expand on the concepts in this ${contentType} with additional details and examples: \n\n"${content || 'No content available'}"`,
        {
          onStart: () => {
            setStreamingResponse('Expanding content...');
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => processResponseChunk(prev, chunk));
          },
          onComplete: (fullResponse: string) => {
            //setAIResponse(processCompleteResponse(fullResponse));
            setIsLoading(false);
            ////setStreamingResponse('');
          },
          onError: (err: any) => {
            console.error("Error expanding content:", err);
            setAIResponse(`Error expanding content: ${cleanErrorPatterns(err.toString())}`);
            setIsLoading(false);
            //setStreamingResponse('');
          }
        },
        { language: selectedLanguage }
      );
    } catch (error) {
      console.error("Error in content expansion:", error);
      setAIResponse(`Error: ${cleanErrorPatterns(error?.toString() || 'Unknown error')}`);
      setIsLoading(false);
      //setStreamingResponse('');
    }
  }, [content, contentType, enabledModes, selectedLanguage]);
  
  // Selection-based functions
  const handleSelectionAction = useCallback((actionType: string) => {
    console.log('AIAssistant: handleSelectionAction called with:', actionType);
    // Always ensure the assistant dialog is visible and not minimized first
    setIsVisible(true);
    setIsMinimized(false);
    
    // Check if we have selected text
    const hasSelection = selectedText && selectedText.trim() !== '';
    
    // Text to process - either the selected text or the full content
    const textToProcess = hasSelection ? selectedText : content;
    
    try {
      // Clear selection UI elements immediately to give visual feedback
      clearSelection();
      
      // Special handling for specific actions
      if (actionType === 'close') {
        // Simply clear selection and hide toolbars - no other action needed
        return;
      }
      
      if (actionType === 'chat') {
        if (hasSelection) {
          // Add user message with the selection
          addUserMessage(`Can you help me understand this: "${selectedText}"`);
        } else {
          // Add general chat message
          addUserMessage(`I'd like to chat about this ${contentType}.`);
        }
        // Switch to chat mode
        setMode('chat');
        setIsLoading(false);
        return;
      }
      
      // Map action types to corresponding modes
      const actionToModeMap: Record<string, AssistantMode> = {
        'explain': 'explain',
        'summarize': 'summary',
        'quiz': 'quiz',
        'expand': 'expand',
        'solution': 'explain',
        'simplify': 'explain',
        'steps': 'explain',
        'hint': 'explain',
        'examples': 'explain',
        'related': 'expand',
        'transportation': 'explain',
        'activities': 'explain',
        'visiting_guide': 'explain',
        'cultural_info': 'explain',
        'photography': 'explain',
        'local_experience': 'explain',
        'top_destinations': 'explain',
        'trip_planning': 'explain',
        'seasonal_guide': 'explain',
        'preparation_guide': 'explain',
        'difficulty_levels': 'explain',
        'budget_planning': 'explain'
      };
      
      // Determine the appropriate mode and ensure it's a valid AssistantMode
      let targetMode: AssistantMode = 'explain'; // Default fallback
      
      if (actionToModeMap[actionType] && enabledModes.includes(actionToModeMap[actionType])) {
        targetMode = actionToModeMap[actionType];
      }
      
      // Reset states before switching mode
      setAIResponse(null);
      //setStreamingResponse('');
      setIsLoading(true);
      
      // Switch to the target mode
      setMode(targetMode);
      
      // Default handling for non-chat mode or when no specific text is selected
      // Generate appropriate prompt based on the action type
      let prompt = '';
      let loadingMessage = 'Processing your request...';
    
      switch (actionType) {
        case 'explain':
          prompt = `Explain this concept or text in detail: "${textToProcess}"`;
          loadingMessage = 'Generating explanation...';
          break;
        case 'summarize':
          prompt = `Summarize this text concisely: "${textToProcess}"`;
          loadingMessage = 'Summarizing...';
          break;
        case 'define':
          prompt = `Define this term or concept: "${textToProcess}"`;
          loadingMessage = 'Finding definition...';
          break;
        case 'quiz':
          prompt = `Generate 2-3 quiz questions based on: "${textToProcess}". Include answers.`;
          loadingMessage = 'Creating quiz questions...';
          break;
        case 'explore':
          prompt = `Explore related topics to: "${textToProcess}". Provide related concepts and ideas.`;
          loadingMessage = 'Exploring related topics...';
          break;
        case 'solution':
          prompt = `Provide a detailed solution for this ${contentType}: "${textToProcess}". Show your work step by step.`;
          loadingMessage = 'Working on solution...';
          break;
        case 'simplify':
          prompt = `Simplify this to make it easier to understand: "${textToProcess}". Use simpler language.`;
          loadingMessage = 'Simplifying...';
          break;
        case 'steps':
          prompt = `Break down the following into step-by-step instructions: "${textToProcess}".`;
          loadingMessage = 'Creating step-by-step guide...';
          break;
        case 'hint':
          prompt = `Provide a helpful hint for this ${contentType} without revealing the full solution: "${textToProcess}".`;
          loadingMessage = 'Generating hint...';
          break;
        case 'examples':
          prompt = `Provide concrete examples to illustrate: "${textToProcess}".`;
          loadingMessage = 'Finding examples...';
          break;
        case 'related':
          prompt = `Identify related topics and concepts to: "${textToProcess}".`;
          loadingMessage = 'Finding related topics...';
          break;
        // Add handlers for quiz results assistant actions
        case 'explain_mistakes':
          prompt = `Analyze these quiz results and provide detailed explanations for each incorrect answer: "${textToProcess}"`;
          loadingMessage = 'Analyzing mistakes...';
          break;
        case 'study_recommendations':
          prompt = `Based on these quiz results, provide personalized study recommendations to improve understanding: "${textToProcess}"`;
          loadingMessage = 'Generating study recommendations...';
          break;
        case 'concept_review':
          prompt = `Summarize and review the key concepts covered in this quiz that need reinforcement: "${textToProcess}"`;
          loadingMessage = 'Reviewing core concepts...';
          break;
        case 'practice':
          prompt = `Generate additional practice questions similar to the ones the user struggled with in this quiz: "${textToProcess}"`;
          loadingMessage = 'Creating practice questions...';
          break;
        case 'transportation':
          prompt = `Provide a comprehensive transportation guide for reaching this destination: "${textToProcess}". Include:

**Transportation Options:**
- Multiple transportation options (flights, buses, private vehicles, etc.)
- Detailed step-by-step directions from major cities
- Approximate costs and travel times
- Tips for different types of travelers (budget, luxury, families)
- Local transportation once you arrive
- Seasonal considerations for travel

**Official Booking Links - Include these exact links:**
- [Nepal Tourism Board](https://www.welcomenepal.com) - Official tourism info
- [Nepal Airlines](https://www.Travel Triberlines.com.np) - National airline
- [Buddha Air](https://www.buddhaair.com) - Domestic flights
- [Yeti Airlines](https://www.yetiairlines.com) - Regional flights
- [Green Line Bus](https://www.greenlinebus.com.np) - Tourist buses
- [Sajha Bus](https://sajhabus.com.np) - Public transport
- [PathaoRide Nepal](https://pathao.com/np) - City ride sharing
- [TAAN](https://www.taan.org.np) - Official trekking guides

**Our Platform Services:**
- [Book Transportation](/bookings)
- [Find Local Guides](/guides)
- [Find Accommodations](/accommodations)
- [Get Navigation Help](/navigate)

Make this a complete, actionable guide with all necessary details and official links.`;
          loadingMessage = 'Preparing comprehensive transportation guide...';
          break;
        case 'activities':
          prompt = `Provide a detailed guide to all activities and attractions at this destination: "${textToProcess}". Include:

**Main Attractions:**
- Primary sights and must-see features
- Unique experiences specific to this location
- Hidden gems and lesser-known spots
- Seasonal attractions and activities

**Activities by Interest:**
- Adventure activities (trekking, climbing, etc.)
- Cultural experiences and ceremonies
- Nature observation and wildlife
- Photography opportunities
- Spiritual and meditation activities

**Practical Details:**
- Duration needed for each activity
- Difficulty levels and age requirements
- Equipment needed and where to rent
- Best times of day for each activity
- Costs and booking requirements

Make this comprehensive and help visitors plan their perfect itinerary.`;
          loadingMessage = 'Compiling activities and attractions...';
          break;
        case 'visiting_guide':
          prompt = `Create a comprehensive visiting guide for this destination: "${textToProcess}". Cover:

**Before You Go:**
- Best time to visit and seasonal considerations
- What to pack and essential gear
- Physical preparation needed
- Permits and documentation required
- Health and safety precautions

**During Your Visit:**
- Recommended itinerary suggestions
- Where to stay (accommodation options)
- Where to eat and local specialties
- Essential services (ATMs, medical, communication)
- Local customs and etiquette

**Practical Tips:**
- Budget planning and cost estimates
- What to expect weather-wise
- Emergency contacts and procedures
- Dos and don'ts for respectful visiting
- Tips from experienced travelers

Provide actionable, detailed advice for a memorable visit.`;
          loadingMessage = 'Creating your visiting guide...';
          break;
        case 'cultural_info':
          prompt = `Provide detailed cultural and historical information about this destination: "${textToProcess}". Include:

**Historical Background:**
- Origins and historical significance
- Important events and legends
- Historical figures connected to this place
- Evolution over time

**Cultural Significance:**
- Religious and spiritual importance
- Cultural practices and traditions
- Festivals and celebrations
- Local beliefs and customs

**Cultural Etiquette:**
- Respectful behavior guidelines
- Appropriate dress codes
- Photography permissions and restrictions
- Interaction with locals
- Religious observances to respect

**Living Culture:**
- Traditional arts and crafts
- Local music and dance
- Architectural styles and features
- Community traditions

Help visitors understand and appreciate the rich cultural heritage.`;
          loadingMessage = 'Exploring cultural heritage...';
          break;
        case 'photography':
          prompt = `Create a comprehensive photography guide for this destination: "${textToProcess}". Include:

**Best Photo Spots:**
- Iconic viewpoints and angles
- Hidden photography gems
- Sunrise and sunset locations
- Unique perspectives and compositions

**Technical Recommendations:**
- Best times of day for photography
- Recommended camera settings
- Essential equipment and lenses
- Lighting conditions throughout the day

**Subject Ideas:**
- Landscape and nature photography
- Cultural and people photography
- Architecture and detail shots
- Wildlife and flora opportunities

**Photography Etiquette:**
- Permission requirements for photos
- Respectful photography of people
- Restricted areas and subjects
- Local customs regarding photography

**Pro Tips:**
- Weather considerations
- Safety while photographing
- Backup and storage solutions
- Sharing and social media guidelines

Help photographers capture the essence and beauty of this destination.`;
          loadingMessage = 'Focusing on photography opportunities...';
          break;
        case 'local_experience':
          prompt = `Provide a detailed guide to authentic local experiences at this destination: "${textToProcess}". Cover:

**Local Cuisine:**
- Traditional dishes and specialties
- Best local restaurants and eateries
- Street food and markets
- Cooking experiences and food tours
- Dietary restrictions and options

**Authentic Experiences:**
- Community-based tourism opportunities
- Traditional craft workshops
- Local festivals and celebrations
- Homestay and cultural immersion
- Meeting local artisans and experts

**Local Lifestyle:**
- Daily life and routines
- Traditional practices and customs
- Local markets and shopping
- Transportation used by locals
- Social customs and interactions

**Supporting Local Community:**
- Local guides and services
- Community-owned businesses
- Responsible tourism practices
- Ethical souvenir shopping
- Giving back to the community

Help visitors connect authentically with local culture and people.`;
          loadingMessage = 'Discovering local experiences...';
          break;
        case 'top_destinations':
          prompt = `Provide a comprehensive guide to the top destinations in this category: "${textToProcess}". Include:

**Featured Destinations:**
- Rank destinations by popularity and significance
- Unique features that make each special
- Difficulty levels for different travelers
- Ideal duration for each destination
- Best seasons to visit each location

**Comparison Guide:**
- Similarities and differences between destinations
- Which destinations complement each other
- Progression from beginner to advanced options
- Budget considerations for each destination

**Planning Recommendations:**
- How to combine multiple destinations
- Transportation between locations
- Accommodation options near each destination
- Essential activities at each location
- Photography opportunities and viewpoints

**Practical Information:**
- Permits and entry requirements
- Local guides and services available
- Safety considerations for each destination
- Equipment needs for different locations

Help travelers choose the perfect destinations for their interests and abilities.`;
          loadingMessage = 'Compiling top destinations...';
          break;
        case 'trip_planning':
          prompt = `Create a comprehensive trip planning guide for this category: "${textToProcess}". Include:

**Itinerary Suggestions:**
- 3-day, 7-day, and 14-day itinerary options
- Flexible itineraries for different interests
- Seasonal itinerary variations
- Budget vs luxury itinerary alternatives

**Route Planning:**
- Logical routing between destinations
- Transportation options and timing
- Where to base yourself for day trips
- Multi-destination circuit options

**Accommodation Strategy:**
- Types of accommodation available
- Best areas to stay in each destination
- Booking timing and strategies
- Budget breakdown for different comfort levels

**Activity Scheduling:**
- Must-do activities and optimal timing
- Weather-dependent activity alternatives
- Advance booking requirements
- Rest days and flexibility built in

**Practical Planning:**
- Packing lists for different durations
- Health and safety preparations
- Communication and connectivity
- Emergency planning and contacts

Provide actionable trip planning guidance for unforgettable experiences.`;
          loadingMessage = 'Planning your perfect trip...';
          break;
        case 'seasonal_guide':
          prompt = `Create a detailed seasonal guide for this category: "${textToProcess}". Cover:

**Seasonal Breakdown:**
- Spring (March-May): weather, activities, pros/cons
- Summer (June-August): monsoon considerations, alternatives
- Autumn (September-November): peak season details
- Winter (December-February): cold weather activities

**Weather Patterns:**
- Temperature ranges throughout the year
- Precipitation patterns and monsoon impact
- Visibility and clear day statistics
- Wind patterns and weather hazards

**Activity Availability:**
- Seasonal activity calendars
- Weather-dependent closures
- Alternative activities during off-seasons
- Special seasonal events and festivals

**Crowd and Cost Considerations:**
- Peak vs off-peak seasons
- Pricing variations throughout the year
- Accommodation availability
- Transportation frequency and reliability

**Detailed Recommendations:**
- Best months for different types of travelers
- Worst times to avoid and why
- Optimal timing for specific activities
- How to make the most of shoulder seasons

Help travelers choose the perfect time for their adventure.`;
          loadingMessage = 'Analyzing seasonal patterns...';
          break;
        case 'preparation_guide':
          prompt = `Create a comprehensive preparation guide for this category: "${textToProcess}". Include:

**Physical Preparation:**
- Fitness requirements and training recommendations
- Specific exercises and conditioning programs
- Altitude acclimatization if applicable
- Health considerations and medical checkups

**Equipment and Gear:**
- Essential equipment lists
- Optional gear for enhanced experience
- Where to buy vs rent equipment
- Quality recommendations and budget options
- Packing strategies and weight considerations

**Documentation and Permits:**
- Required permits and how to obtain them
- Visa requirements and processing times
- Insurance recommendations
- Emergency contact registration

**Knowledge Preparation:**
- Cultural etiquette and customs
- Basic language phrases
- Local customs and traditions
- Safety protocols and emergency procedures

**Practical Preparations:**
- Booking strategies and timing
- Currency exchange and ATM availability
- Communication options
- Transportation arrangements
- Accommodation booking tips

Ensure travelers are fully prepared for their adventure.`;
          loadingMessage = 'Preparing your adventure guide...';
          break;
        case 'difficulty_levels':
          prompt = `Provide a detailed difficulty assessment for this category: "${textToProcess}". Include:

**Difficulty Classification:**
- Beginner-friendly options with minimal requirements
- Intermediate destinations for experienced travelers
- Advanced/expert level challenges
- Technical skill requirements for each level

**Physical Requirements:**
- Fitness levels needed for different destinations
- Endurance and strength requirements
- Age considerations and limitations
- Health conditions that may affect participation

**Technical Skills:**
- Previous experience recommendations
- Skills that can be learned on-site
- Training courses available
- Equipment handling requirements

**Risk Assessment:**
- Safety considerations for each difficulty level
- Weather-related risks and mitigation
- Emergency procedures and rescue options
- Insurance coverage recommendations

**Progression Pathways:**
- How to build up to more challenging destinations
- Skill development opportunities
- Local training and guiding options
- Step-by-step advancement recommendations

Help travelers choose appropriate challenges for their skill level.`;
          loadingMessage = 'Assessing difficulty levels...';
          break;
        case 'budget_planning':
          prompt = `Create a comprehensive budget planning guide for this category: "${textToProcess}". Include:

**Budget Categories:**
- Ultra-budget (backpacker) options and costs
- Mid-range comfort travel expenses
- Luxury travel cost breakdowns
- Premium/exclusive experience pricing

**Cost Breakdown:**
- Transportation costs (domestic and international)
- Accommodation expenses by category
- Food and dining budget ranges
- Activity and entrance fees
- Equipment rental vs purchase costs
- Guide services and porter fees

**Money-Saving Tips:**
- Off-season pricing advantages
- Group booking discounts
- Local vs tourist pricing strategies
- Free and low-cost activities
- Budget accommodation alternatives

**Hidden Costs:**
- Permit and documentation fees
- Insurance and medical costs
- Tipping customs and expectations
- Emergency fund recommendations
- Equipment replacement and maintenance

**Payment Methods:**
- Cash vs card acceptance
- ATM availability and fees
- Currency exchange strategies
- Mobile payment options
- Bargaining customs and etiquette

Help travelers budget effectively for their Nepal adventure.`;
          loadingMessage = 'Calculating budget requirements...';
          break;
        default:
          // Check if this is a custom action from toolbar actions
          const customAction = toolbarActions?.find(action => action.action === actionType);
          if (customAction) {
            prompt = `Regarding this ${contentType}: "${textToProcess}". Please ${customAction.action} as requested.`;
            loadingMessage = `Processing ${customAction.label.toLowerCase()}...`;
          } else {
            prompt = `Analyze this text: "${textToProcess}". Provide insights and explanations.`;
            loadingMessage = 'Analyzing...';
          }
      }
      
      // Make the API call
      aiService.getCompletionStream(
        prompt,
        {
          onStart: () => {
            setStreamingResponse(loadingMessage);
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => processResponseChunk(prev, chunk));
          },
          onComplete: (fullResponse: string) => {
            //setAIResponse(processCompleteResponse(fullResponse));
            setIsLoading(false);
            //setStreamingResponse('');
          },
          onError: (err: any) => {
            console.error(`Error processing ${actionType} action:`, err);
            setAIResponse(`Error: ${cleanErrorPatterns(err.toString())}`);
            setIsLoading(false);
            //setStreamingResponse('');
          }
        },
        { language: selectedLanguage }
      );
    } catch (error) {
      console.error('Error handling selection action:', error);
      setAIResponse(`Error processing your request: ${error}`);
      setIsLoading(false);
    }
  }, [selectedText, content, contentType, enabledModes, toolbarActions, addUserMessage, clearSelection, selectedLanguage]);
  
  // Handle chat
  const switchToChat = useCallback(() => {
    if (!enabledModes.includes('chat')) return;
    
    setMode('chat');
  }, [enabledModes]);
  
  const submitChatMessage = useCallback(async () => {
    if (!chatInput.trim()) return; // Removed isLoading check to allow multiple submissions
    
    const userMessage = chatInput;
    setChatInput('');
    addUserMessage(userMessage);
    
    setIsLoading(true);
    //setStreamingResponse('');
    
    try {
      const currentMessages: ChatMessage[] = [
        ...chatMessages.map(msg => ({
          role: msg.role as 'system' | 'user' | 'assistant',
          content: msg.content
        })),
        { role: 'user' as const, content: userMessage }
      ];
      
      await aiService.getChatCompletionStream(
        currentMessages,
        {
          onStart: () => {
            setStreamingResponse('Thinking...');
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => processResponseChunk(prev, chunk));
          },
          onComplete: (fullResponse: string) => {
            addAssistantMessage(processCompleteResponse(fullResponse));
            setIsLoading(false);
            // //setStreamingResponse('');
          },
          onError: (err: any) => {
            console.error("Error in chat:", err);
            addAssistantMessage(`Error: ${cleanErrorPatterns(err.toString())}`);
            setIsLoading(false);
            //setStreamingResponse('');
          }
        },
        { language: selectedLanguage }
      );
    } catch (error) {
      console.error("Error in chat submission:", error);
      addAssistantMessage(`Error: ${cleanErrorPatterns(error?.toString() || 'Unknown error')}`);
      setIsLoading(false);
      //setStreamingResponse('');
    }
  }, [chatInput, chatMessages, addUserMessage, addAssistantMessage, selectedLanguage]);
  
  // Copy response to clipboard
  const copyToClipboard = useCallback(() => {
    if (!aiResponse) return;
    
    navigator.clipboard.writeText(aiResponse)
      .then(() => {
        // Could show a toast notification here - but not needed for now
        })
      .catch(err => {
        console.error('Failed to copy content: ', err);
      });
  }, [aiResponse]);
  
  // Setup audio element for speech playback
  useEffect(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.onended = () => setIsAudioPlaying(false);
      audioRef.current = audio;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);
  
  // Generate speech from text
  const generateSpeech = useCallback(async (text: string) => {
    if (!text.trim()) return;
    
    setAudioLoading(true);
    
    try {
      let cleanText = text;
      cleanText = cleanText.replace(/```[\s\S]*?```/g, '');
      cleanText = cleanText.replace(/[*_~`#]/g, '');
      if (cleanText.length > 4000) {
        cleanText = cleanText.substring(0, 4000) + "...";
      }
      
      // Use your API's audio generation endpoint
      const response = await fetch(`${API.BASE_URL}/api/audio_generation/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: cleanText,
          voice: selectedVoice,
          language: selectedLanguage,
          speed: 1.0,
          summarize: true
        })
      });
      
      const data = await response.json();
      
      if (data && data.status === 'success') {
        // Set the audio URL for playback
        const cleanApiUrl = API.BASE_URL.endsWith('/') ? API.BASE_URL.slice(0, -1) : API.BASE_URL;
        const cleanAudioPath = data.url.startsWith('/') ? data.url : `/${data.url}`;
        const audioUrl = `${cleanApiUrl}${cleanAudioPath}`;
        setAudioUrl(audioUrl);
        
        // Load and play the audio
        if (audioRef.current) {
          audioRef.current.src = audioUrl;
          audioRef.current.onloadedmetadata = () => {
            setAudioLoading(false);
            playAudio();
          };
          audioRef.current.onerror = (e) => {
            console.error('Error loading audio file:', e);
            setAudioLoading(false);
          };
        }
      } else {
        throw new Error(data?.message || 'Failed to generate audio');
      }
    } catch (error) {
      console.error('Error generating audio:', error);
      setAudioLoading(false);
    }
  }, [selectedVoice, selectedLanguage]);

  // Helper to get current text to speak
  const getSpeakText = useCallback((): string => {
    let textToSpeak = '';
    if (mode === 'chat') {
      const latestAssistantMsg = chatMessages.filter(msg => msg.role === 'assistant').pop();
      textToSpeak = latestAssistantMsg?.content || '';
    } else {
      textToSpeak = aiResponse || streamingResponse || '';
    }
    return textToSpeak;
  }, [mode, chatMessages, aiResponse, streamingResponse]);
  
  // Audio playback control functions
  const playAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play()
        .then(() => {
          setIsAudioPlaying(true);
        })
        .catch(error => {
          console.error('Error playing audio:', error);
          setIsAudioPlaying(false);
        });
    }
  }, []);
  
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsAudioPlaying(false);
    }
  }, []);
  
  // Handle speak button click based on current mode
  const handleSpeakClick = useCallback(() => {
    // If audio is already playing, stop it
    if (isAudioPlaying) {
      stopAudio();
      return;
    }
    
    // If audio is already loaded, just play it
    if (audioUrl && audioRef.current) {
      playAudio();
      return;
    }
    
    // Get content based on current mode
    const textToSpeak = getSpeakText();
    
    // Generate speech if we have content
    if (textToSpeak) {
      generateSpeech(textToSpeak);
    }
  }, [getSpeakText, isAudioPlaying, audioUrl, generateSpeech, playAudio, stopAudio]);

  // Regenerate audio by clearing current and generating afresh
  const handleRegenerateAudio = useCallback(() => {
    try {
      // Show loading immediately for regenerate action
      setAudioLoading(true);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current.src = '';
      }
      setIsAudioPlaying(false);
      setAudioUrl('');
      const textToSpeak = getSpeakText();
      if (textToSpeak) {
        generateSpeech(textToSpeak);
      }
    } catch (e) {
      // noop
    }
  }, [getSpeakText, generateSpeech]);
  
  // Portal for rendering the assistant
  if (typeof window === 'undefined') return null;
  
  // Define mode icon mapping
  const modeIcons = {
    'summary': <Book className="h-4 w-4" />,
    'explain': <Info className="h-4 w-4" />,
    'quiz': <PencilRuler className="h-4 w-4" />,
    'expand': <Zap className="h-4 w-4" />,
    'chat': <MessageCircle className="h-4 w-4" />
  };

  return createPortal(
    <>
      {/* Floating selection toolbar for text selection */}
      {isToolbarVisible && selectionPosition && (
        <FloatingSelectionToolbar
          position={selectionPosition}
          handleSelectionAction={handleSelectionAction}
          isToolbarVisible={isToolbarVisible}
          customActions={toolbarActions}
        />
      )}
      
      {/* Auto suggestion bubble for quick actions */}
      {isAutoBubbleVisible && selectionPosition && (
        <SimpleAutoSuggestionBubble
          position={{
            x: selectionPosition.x + (selectionPosition.width / 2),
            y: selectionPosition.y + selectionPosition.height + 10
          }}
          selectedText={selectedText}
          isVisible={isAutoBubbleVisible}
          onAction={handleSelectionAction}
          customActions={suggestionActions}
        />
      )}
      
      {/* Main AI Assistant Dialog */}
      <Dialog 
        open={isVisible} 
        onOpenChange={(open) => {
          if (!open) closeAssistant();
        }}
      >
        <DialogContent 
          className={cn(
            "w-full max-w-[95vw] sm:max-w-[600px] md:max-w-[800px] lg:max-w-[900px]",
            "mt-2 sm:mt-6 md:mt-10 p-0 gap-0 flex flex-col rounded-2xl border-0 shadow-2xl",
            isChatMaximized ? "max-h-[95vh] sm:max-h-[90vh]" : "max-h-[80vh] sm:max-h-[70vh]"
          )}
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader className="px-3 sm:px-4 py-3 border-b bg-gradient-to-r from-[#4c1c82] to-emerald-700 text-white rounded-t-2xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <DialogTitle className="font-semibold text-sm sm:text-base flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-white bg-opacity-20 flex items-center justify-center">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="flex flex-col">
                  <span>AI Assistant</span>
                  {contentTitle && <span className="text-xs opacity-80 font-normal">{contentTitle}</span>}
                </div>
              </DialogTitle>

              <div className="flex items-center gap-1 ml-auto flex-wrap justify-end">
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value as 'en-US' | 'ne-NP' | 'hi-IN' | 'zh-CN')}
                  className="h-8 text-xs px-2 rounded-lg border border-white/30 bg-white/10 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 max-w-[100px] sm:max-w-[120px] transition-all duration-200 [&>option]:bg-gray-800 [&>option]:text-white [&>option]:border-gray-700"
                  aria-label="Language"
                  title="Language"
                >
                  <option value="en-US" className="bg-gray-800 text-white">English</option>
                  <option value="ne-NP" className="bg-gray-800 text-white">Nepali</option>
                  <option value="hi-IN" className="bg-gray-800 text-white">Hindi</option>
                  <option value="zh-CN" className="bg-gray-800 text-white">Chinese</option>
                </select>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 px-2 sm:px-3 text-white hover:bg-white/20 transition-all duration-200"
                  onClick={handleSpeakClick}
                  disabled={false}
                  aria-label={isAudioPlaying ? "Stop audio" : "Speak response"}
                >
                  {audioLoading ? (
                    <RefreshCw className="h-4 w-4 mr-0 sm:mr-1 animate-spin" />
                  ) : isAudioPlaying ? (
                    <Pause className="h-4 w-4 mr-0 sm:mr-1" />
                  ) : (
                    <Volume1 className="h-4 w-4 mr-0 sm:mr-1" />
                  )}
                  <span className="text-xs sm:inline hidden">
                    {audioLoading ? "Loading..." : isAudioPlaying ? "Stop" : "Speak"}
                  </span>
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 px-2 sm:px-3 text-white hover:bg-white/20 transition-all duration-200"
                  onClick={handleRegenerateAudio}
                  disabled={audioLoading}
                  aria-label="Regenerate audio"
                  title="Regenerate audio"
                >
                  <RefreshCw className={`h-4 w-4 mr-0 sm:mr-1 ${audioLoading ? 'animate-spin' : ''}`} />
                  <span className="text-xs sm:inline hidden">{audioLoading ? 'Loading...' : 'Regenerate'}</span>
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 px-2 sm:px-3 text-white hover:bg-white/20 transition-all duration-200" 
                  onClick={copyToClipboard}
                  aria-label="Copy response"
                >
                  <Clipboard className="h-4 w-4 mr-0 sm:mr-1" />
                  <span className="text-xs sm:inline hidden">Copy</span>
                </Button>
                <Button
                  onClick={toggleChatMaximize}
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-white opacity-80 hover:opacity-100 hover:bg-white/20 transition-all duration-200"
                  aria-label={isChatMaximized ? "Minimize" : "Maximize"}
                >
                  {isChatMaximized ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  onClick={closeAssistant}
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-white opacity-80 hover:opacity-100 hover:bg-white/20 transition-all duration-200"
                  aria-label="Close assistant"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>
          
          {/* Toolbar for mode switching */}
          <div className="border-b border-gray-200 dark:border-gray-700 px-3 sm:px-4 py-2 bg-gray-50 dark:bg-gray-800">
            <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
              {finalToolbarActions.map((action) => (
                <Button
                  key={action.id}
                  variant={mode === action.action as AssistantMode ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "h-8 gap-1 text-xs px-2 sm:px-3 rounded-lg transition-all duration-200",
                    mode === action.action as AssistantMode 
                      ? "bg-emerald-600 text-white hover:bg-emerald-700" 
                      : "hover:bg-gray-200 dark:hover:bg-gray-700"
                  )}
                  title={action.tooltip}
                  onClick={() => {
                    // Handle the action based on its type
                    if (action.action === 'summary') generateSummary();
                    else if (action.action === 'explain') explainConcept();
                    else if (action.action === 'quiz') generateQuiz();
                    else if (action.action === 'expand') expandContent();
                    else if (action.action === 'chat') switchToChat();
                    else handleSelectionAction(action.action);
                  }}
                >
                  {action.icon}
                  <span className="hidden xs:inline sm:inline">{action.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Main content area */}
          <div className="flex-1 flex flex-col bg-white dark:bg-gray-900 rounded-b-2xl min-h-0">
            {mode === 'chat' ? (
              <ChatInterface
                messages={chatMessages}
                chatInput={chatInput}
                setChatInput={setChatInput}
                submitChatMessage={submitChatMessage}
                isLoading={isLoading}
                streamingResponse={streamingResponse}
              />
            ) : (
              <>
                <div className="flex-1 overflow-y-auto min-h-0 custom-scrollbar smooth-scroll">
                  <AIContentDisplay
                    aiResponse={aiResponse}
                    isLoading={isLoading}
                    mode={mode}
                    streamingResponse={streamingResponse}
                  />
                </div>
      
                {/* Continue in Chat button */}
                {aiResponse && !isLoading && (
                  <div className="p-3 sm:p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex justify-end">
                    <Button 
                      onClick={() => {
                        addAssistantMessage(`Here's the ${mode} I generated earlier:\n\n${aiResponse}`);
                        addAssistantMessage("What would you like to know more about this topic?");
                        switchToChat();
                      }}
                      variant="default"
                      size="sm"
                      className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-all duration-200"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span className="hidden xs:inline">Continue in Chat</span>
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>,
    document.body
  );
};

export default AIAssistant;

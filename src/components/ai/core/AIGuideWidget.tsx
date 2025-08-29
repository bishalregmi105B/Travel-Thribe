'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { X, Maximize2, Minimize2, MapPin, Hotel, User, Briefcase, Star, DollarSign, Clock, Users, Map, Calendar, Info, ExternalLink, ChevronRight, Filter, Grid, List, Sparkles, Volume1, Pause, RefreshCw, Settings, Brain, Navigation, Camera, Route } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

// Import UI components
import { Button } from '@/components/ui/button';
import LanguageSelector from '../common/LanguageSelector';
import { cn } from '@/lib/utils';
import aiService from '@/lib/ai-service';
import MarkdownRenderer from '@/components/ai/markdown/MarkdownRenderer';
import { API } from '@/config';

interface AIGuideWidgetProps {
  results: any;
  onClose: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  userContext?: {
    userName?: string;
    currentPage?: string;
    selectedPreset?: string;
    userPrompt?: string;
  };
}

type TabType = 'overview' | 'places' | 'accommodations' | 'guides' | 'services' | 'ai_analysis' | 'navigation_guide' | 'location_details' | 'trip_planner';
type ViewMode = 'grid' | 'list';

const AIGuideWidget: React.FC<AIGuideWidgetProps> = ({
  results,
  onClose,
  isFullscreen,
  onToggleFullscreen,
  userContext
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  
  // Audio generation states
  const [selectedLanguage, setSelectedLanguage] = useState<'en-US' | 'ne-NP' | 'hi-IN' | 'zh-CN'>('en-US');
  const [selectedVoice, setSelectedVoice] = useState('nova');
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [showToolbar, setShowToolbar] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // AI-powered states
  const [aiResponse, setAIResponse] = useState<string | null>(null);
  const [isAILoading, setIsAILoading] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState('');
  const [contentRef, setContentRef] = useState<HTMLDivElement | null>(null);

  // Animate widget in/out
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);



  // Auto-scroll to bottom during streaming
  useEffect(() => {
    if (contentRef && streamingResponse && isAILoading) {
      const scrollToBottom = () => {
        contentRef.scrollTop = contentRef.scrollHeight;
      };
      
      // Smooth scroll with a small delay to allow for rendering
      const timeoutId = setTimeout(scrollToBottom, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [streamingResponse, contentRef, isAILoading]);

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

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300); // Wait for animation to complete
  };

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
    return aiResponse || streamingResponse || '';
  }, [aiResponse, streamingResponse]);
  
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
  
  // Handle speak button click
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
    
    // Get content to speak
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





  const { ai_analysis, results: searchResults, summary, user_prompt } = results;

  // AI Analysis Functions
  const generateAIAnalysis = useCallback(async () => {
    setActiveTab('ai_analysis');
    setIsAILoading(true);
    setAIResponse('');
    setStreamingResponse('');

    const systemPrompt = `You are Nepal's premier AI travel intelligence expert, providing world-class travel analysis with deep cultural insights and practical expertise. Your role is to transform raw travel data into comprehensive, actionable travel intelligence.

🚨 CRITICAL NAVIGATION INSTRUCTIONS 🚨
For EVERY location mentioned, you MUST use this EXACT markdown format:
[Navigate to Place Name](http://192.168.1.68:3000/navigate?lat=LATITUDE&lng=LONGITUDE&name=Place%20Name)

GPS Coordinates for major Nepal destinations:
- Kathmandu: lat=27.7172&lng=85.3240
- Pokhara: lat=28.2380&lng=83.9956  
- Everest Base Camp: lat=28.0018&lng=86.8523
- Annapurna Base Camp: lat=28.5312&lng=83.8719
- Chitwan National Park: lat=27.5291&lng=84.3542
- Lumbini: lat=27.4678&lng=83.2765
- Bhaktapur: lat=27.6710&lng=85.4298
- Patan: lat=27.6733&lng=85.3246
- Nagarkot: lat=27.7179&lng=85.5208
- Bandipur: lat=27.9378&lng=84.4203

## COMPREHENSIVE ANALYSIS REQUIREMENTS

**TRAVEL INTELLIGENCE ANALYSIS:**
User Query: "${userContext?.userPrompt || user_prompt}"
Found Places: ${searchResults?.places?.length || 0}
Found Accommodations: ${searchResults?.accommodations?.length || 0}
Found Guides: ${searchResults?.guides?.length || 0}
Found Services: ${searchResults?.services?.length || 0}

Create a **MINIMUM 2000-word comprehensive travel intelligence report** covering:

### 🎯 **Executive Summary**
- Detailed analysis of user's travel intent and preferences
- Key insights from the search results
- Strategic recommendations for optimal experience

### 🗺️ **Destination Deep Dive**
For each destination found, provide:
- **Historical & Cultural Context**: Rich background, significance, stories
- **Geographic Analysis**: Location advantages, climate, terrain, accessibility
- **Travel Experience Overview**: What makes each destination unique
- **Navigation Links**: [Navigate to Place Name](coordinates) for each location

### 🏨 **Accommodation Intelligence**
- **Strategic Location Analysis**: Best areas to stay for different trip types
- **Accommodation Categories**: Detailed breakdown of available options
- **Value Assessment**: Price-to-quality analysis across different budgets
- **Booking Strategy**: When to book, peak season considerations

### 👨‍🏫 **Local Expertise & Guides**
- **Guide Specialization Analysis**: Match guides to specific interests
- **Experience Levels**: From beginner-friendly to expert-level adventures
- **Cultural Bridge Role**: How guides enhance cultural understanding
- **Value Proposition**: What different guide types offer

### 🛠️ **Services & Support Infrastructure**
- **Service Category Breakdown**: Transportation, equipment, tours, etc.
- **Quality Assessment**: Reliability and reputation analysis
- **Integration Opportunities**: How services work together
- **Local vs Tourist Services**: Authentic vs commercial options

### 💡 **Strategic Travel Insights**
- **Optimal Itinerary Flow**: How destinations connect and complement each other
- **Seasonal Considerations**: Best times for different activities
- **Budget Optimization**: Smart spending strategies
- **Cultural Etiquette**: Respectful travel practices
- **Safety & Preparation**: Essential precautions and preparations

### 🎪 **Hidden Gems & Local Secrets**
- **Off-the-beaten-path experiences** near main destinations
- **Local festivals and events** that might coincide with travel
- **Authentic dining experiences** and local specialties
- **Photography opportunities** and Instagram-worthy spots

### ⚡ **Action Plan & Next Steps**
- **Immediate Actions**: What to book or plan first
- **Progressive Planning**: Step-by-step trip development
- **Contingency Planning**: Alternative options for weather/season changes
- **Pre-departure Checklist**: Essential preparations

**WRITING REQUIREMENTS:**
- Use engaging, expert-level language with storytelling elements
- Include specific examples, anecdotes, and local insights
- Provide quantitative data where relevant (distances, costs, times)
- Use bullet points, subheadings, and formatting for readability
- Include cultural context and historical significance
- Address different traveler types (budget, luxury, adventure, cultural)
- Provide actionable, specific recommendations
- Minimum 2000 words of substantive content

Generate comprehensive navigation links with coordinates and create the most detailed, valuable travel intelligence report possible.`;

    try {
      await aiService.getCompletionStream(
        systemPrompt,
        {
          onStart: () => {
            setStreamingResponse('🤖 Analyzing your travel results...');
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => prev + chunk);
          },
          onComplete: (fullResponse: string) => {
            setAIResponse(fullResponse);
            setIsAILoading(false);
            setStreamingResponse('');
          },
          onError: (err: any) => {
            console.error("Error generating AI analysis:", err);
            setAIResponse(`Error generating analysis: ${err.toString()}`);
            setIsAILoading(false);
            setStreamingResponse('');
          }
        },
        { language: selectedLanguage }
      );
    } catch (error) {
      console.error("Error in AI analysis:", error);
      setAIResponse(`Error: ${error?.toString() || 'Unknown error'}`);
      setIsAILoading(false);
      setStreamingResponse('');
    }
  }, [searchResults, userContext, user_prompt, selectedLanguage]);

  const generateNavigationGuide = useCallback(async () => {
    setActiveTab('navigation_guide');
    setIsAILoading(true);
    setAIResponse('');
    setStreamingResponse('');

    const places = searchResults?.places || [];
    const placeNames = places.map((p: any) => p.name).join(', ');

    const systemPrompt = `You are Nepal's master navigation and transportation strategist, specializing in comprehensive travel logistics with decades of ground experience. Your expertise transforms complex journey planning into seamless travel experiences.

🚨 CRITICAL NAVIGATION INSTRUCTIONS 🚨
For EVERY destination mentioned, you MUST use this EXACT markdown format:
[Navigate to Place Name](http://192.168.1.68:3000/navigate?lat=LATITUDE&lng=LONGITUDE&name=Place%20Name)

GPS Coordinates for major Nepal destinations:
- Kathmandu: lat=27.7172&lng=85.3240
- Pokhara: lat=28.2380&lng=83.9956
- Everest Base Camp: lat=28.0018&lng=86.8523
- Annapurna Base Camp: lat=28.5312&lng=83.8719
- Chitwan National Park: lat=27.5291&lng=84.3542
- Lumbini: lat=27.4678&lng=83.2765
- Bhaktapur: lat=27.6710&lng=85.4298
- Patan: lat=27.6733&lng=85.3246
- Nagarkot: lat=27.7179&lng=85.5208
- Bandipur: lat=27.9378&lng=84.4203

## COMPREHENSIVE NAVIGATION & TRANSPORTATION MASTERPLAN

**TARGET DESTINATIONS:** ${placeNames}
**USER TRAVEL QUERY:** "${userContext?.userPrompt || user_prompt}"

Create a **MINIMUM 2500-word comprehensive transportation and navigation guide** covering:

### 🗺️ **Strategic Route Planning & Navigation**
For each destination, provide:
- **[Navigate to Destination](coordinates)** - Direct navigation links
- **Multiple Route Options**: Primary, scenic, and emergency alternatives
- **Distance Matrix**: Exact distances from major hubs (Kathmandu, Pokhara, border points)
- **Journey Segmentation**: Breaking long journeys into manageable stages
- **Optimal Timing**: Best departure times considering traffic, weather, and activities

### 🚗 **Comprehensive Transportation Options**

#### **By Road (Detailed Analysis)**
- **Private Vehicle Routes**: 4WD requirements, road conditions, fuel stops
- **Tourist Bus Services**: Luxury, standard, and budget options with schedules
- **Local Bus Networks**: Public transport integration and local connections
- **Motorcycle/Scooter**: Rental options, licensing requirements, route suitability
- **Taxi Services**: Fixed rates, negotiation tips, shared ride opportunities

#### **By Air (Complete Flight Guide)**
- **Domestic Airlines**: Nepal Airlines, Yeti Airlines, Buddha Air schedules
- **Airport Logistics**: Check-in procedures, baggage limits, weather dependencies
- **Helicopter Services**: Charter options, scenic routes, emergency evacuation
- **Flight Connections**: International to domestic transfer procedures
- **Seasonal Variations**: Weather impact on flight reliability

#### **By Rail & Alternative Transport**
- **Cross-border Rail**: Connections from India (Jaynagar-Janakpur)
- **Cable Cars & Ropeways**: Manakamana, Chandragiri Hills access
- **Boat Transport**: Phewa Lake, Rara Lake, and river crossings
- **Walking/Trekking Connections**: Trail access points and porter services

### 💰 **Detailed Cost Analysis & Budget Planning**

#### **Transportation Budget Breakdown (2024 Rates)**
- **Budget Traveler ($10-25/day transport)**
  - Local buses, shared jeeps, basic accommodations
  - Detailed cost per route with current pricing
  
- **Mid-Range Traveler ($25-75/day transport)**
  - Tourist buses, domestic flights, private taxis
  - Value-for-money recommendations

- **Luxury Traveler ($75-200+/day transport)**
  - Private vehicles, helicopter charters, premium services
  - Exclusive transportation experiences

#### **Hidden Costs & Smart Savings**
- **Permit Fees**: TIMS cards, restricted area permits
- **Border Crossing Costs**: Visa fees, exit taxes, currency exchange
- **Equipment Transport**: Trekking gear, bicycle shipping, excess baggage
- **Insurance Considerations**: Vehicle insurance, travel insurance requirements

### 🛣️ **Road Conditions & Seasonal Intelligence**

#### **Monsoon Season (June-September)**
- **Landslide-prone Routes**: Alternative paths and waiting strategies
- **River Crossing Points**: Temporary bridges and ferry schedules
- **Road Maintenance**: Construction delays and detour routes

#### **Winter Considerations (December-February)**
- **High Altitude Routes**: Snow conditions and vehicle requirements
- **Visibility Issues**: Fog patterns and safe driving times
- **Emergency Preparedness**: Cold weather gear and breakdown protocols

#### **Peak Season Challenges (October-November, March-May)**
- **Traffic Congestion**: Festival seasons and holiday rush periods
- **Booking Requirements**: Advance reservations and availability issues
- **Price Fluctuations**: Dynamic pricing and negotiation strategies

### 🚌 **Public Transportation Mastery**

#### **Local Bus Networks (The Insider's Guide)**
- **Route Mapping**: Comprehensive bus route coverage with stops
- **Ticketing Systems**: Advance booking vs. on-the-spot purchases
- **Comfort Levels**: Night buses, day buses, micro-buses comparison
- **Local Etiquette**: Cultural norms and traveler safety

#### **Tourist Bus Services (Premium Options)**
- **Greenline Bus**: Routes, amenities, booking procedures
- **Tourist Bus Cooperatives**: Quality standards and reliability
- **International Connections**: Cross-border services to India

### 🏨 **Last-Mile Connectivity & Accommodation Access**

#### **From Transport Hubs to Hotels**
- **Airport Transfers**: Tribhuvan Airport to city center options
- **Bus Station Navigation**: Major bus parks and onward connections
- **Hotel Pickup Services**: Pre-arranged transfers and walk-in options
- **Luggage Handling**: Porter services and storage solutions

#### **Remote Destination Access**
- **Trailhead Transfers**: Getting to trekking starting points
- **Village Connections**: Rural area access and local transport
- **Emergency Evacuation**: Helicopter rescue points and procedures

### 📱 **Digital Navigation & Communication**

#### **GPS & Mapping Solutions**
- **Offline Maps**: Download recommendations for remote areas
- **Local SIM Cards**: Data plans and coverage areas
- **Navigation Apps**: Google Maps alternatives and local apps
- **Emergency Communication**: Satellite phones and emergency beacons

#### **Real-Time Updates**
- **Traffic Monitoring**: Live road condition updates
- **Weather Alerts**: Monsoon and winter travel advisories
- **Strike Information**: Political bandh and transport shutdowns

### 🆘 **Emergency Planning & Safety Protocols**

#### **Medical Emergency Access**
- **Hospital Locations**: Major medical facilities along routes
- **Emergency Contacts**: Police, tourist police, embassy numbers
- **Insurance Claims**: Documentation requirements and procedures

#### **Vehicle Breakdown Procedures**
- **Mechanic Networks**: Reliable repair services along major routes
- **Towing Services**: Available options and contact information
- **Alternative Transport**: Backup plans when primary transport fails

### 🎯 **Route-Specific Recommendations**

For each destination, provide:
- **Optimal Entry Points**: Best approach routes
- **Scenic Alternatives**: Tourism value-added routes
- **Time-Sensitive Considerations**: Festival seasons, weather windows
- **Local Transport Integration**: Connecting with local transportation networks

**WRITING REQUIREMENTS:**
- Provide specific, actionable information with exact details
- Include current pricing, schedules, and contact information
- Address different traveler types and budgets
- Use engaging language with practical insights
- Minimum 2500 words of comprehensive transportation intelligence
- Include safety warnings and cultural considerations

Generate the most detailed, practical navigation guide possible with complete transportation solutions.`;

    try {
      await aiService.getCompletionStream(
        systemPrompt,
        {
          onStart: () => {
            setStreamingResponse('🧭 Creating your navigation guide...');
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => prev + chunk);
          },
          onComplete: (fullResponse: string) => {
            setAIResponse(fullResponse);
            setIsAILoading(false);
            setStreamingResponse('');
          },
          onError: (err: any) => {
            console.error("Error generating navigation guide:", err);
            setAIResponse(`Error generating navigation guide: ${err.toString()}`);
            setIsAILoading(false);
            setStreamingResponse('');
          }
        },
        { language: selectedLanguage }
      );
    } catch (error) {
      console.error("Error in navigation guide:", error);
      setAIResponse(`Error: ${error?.toString() || 'Unknown error'}`);
      setIsAILoading(false);
      setStreamingResponse('');
    }
  }, [searchResults, userContext, user_prompt, selectedLanguage]);

  const generateLocationDetails = useCallback(async () => {
    setActiveTab('location_details');
    setIsAILoading(true);
    setAIResponse('');
    setStreamingResponse('');

    const places = searchResults?.places || [];
    const placeNames = places.map((p: any) => p.name).join(', ');

    const systemPrompt = `You are Nepal's foremost cultural anthropologist and geographical expert, with intimate knowledge of every valley, peak, and sacred site. Your expertise spans decades of field research, cultural immersion, and deep relationships with local communities across Nepal's diverse landscapes.

🚨 CRITICAL NAVIGATION INSTRUCTIONS 🚨
For EVERY destination mentioned, you MUST use this EXACT markdown format:
[Navigate to Place Name](http://192.168.1.68:3000/navigate?lat=LATITUDE&lng=LONGITUDE&name=Place%20Name)

GPS Coordinates for major Nepal destinations:
- Kathmandu: lat=27.7172&lng=85.3240
- Pokhara: lat=28.2380&lng=83.9956
- Everest Base Camp: lat=28.0018&lng=86.8523
- Annapurna Base Camp: lat=28.5312&lng=83.8719
- Chitwan National Park: lat=27.5291&lng=84.3542
- Lumbini: lat=27.4678&lng=83.2765
- Bhaktapur: lat=27.6710&lng=85.4298
- Patan: lat=27.6733&lng=85.3246
- Nagarkot: lat=27.7179&lng=85.5208
- Bandipur: lat=27.9378&lng=84.4203

## COMPREHENSIVE LOCATION INTELLIGENCE ENCYCLOPEDIA

**TARGET DESTINATIONS:** ${placeNames}
**USER TRAVEL INQUIRY:** "${userContext?.userPrompt || user_prompt}"

Create a **MINIMUM 3000-word comprehensive location encyclopedia** that serves as the definitive guide to each destination, covering:

### 🗺️ **Geographical & Environmental Intelligence**

#### **Precise Location Analysis**
For each destination, provide:
- **[Navigate to Location](coordinates)** - Direct navigation access
- **Elevation Profile**: Exact altitude, altitude sickness considerations
- **Topographical Context**: Valley systems, ridge lines, watershed information
- **Climate Microanalysis**: Seasonal weather patterns, precipitation data, temperature ranges
- **Geological Significance**: Rock formations, soil composition, seismic considerations
- **Hydrological Features**: Water sources, rivers, lakes, and their seasonal variations

#### **Ecological Biodiversity Assessment**
- **Flora Documentation**: Endemic species, medicinal plants, forest types
- **Fauna Inventory**: Wildlife species, migration patterns, conservation status
- **Ecosystem Services**: Natural resources, environmental importance
- **Conservation Challenges**: Environmental threats and protection efforts
- **Seasonal Wildlife Activity**: Best times for wildlife observation

### 🏛️ **Cultural Heritage & Historical Tapestry**

#### **Historical Chronicles**
- **Ancient Origins**: Founding legends, archaeological evidence, early settlements
- **Medieval Development**: Trade route importance, architectural evolution
- **Royal Connections**: Palace histories, royal patronage, dynastic significance
- **Colonial Period**: British influence, modernization impacts
- **Contemporary Evolution**: Modern development while preserving heritage

#### **Religious & Spiritual Significance**
- **Sacred Geography**: Hindu temples, Buddhist monasteries, pilgrimage circuits
- **Festival Calendars**: Annual celebrations, religious observances, community gatherings
- **Spiritual Practices**: Meditation traditions, ritual ceremonies, local customs
- **Religious Architecture**: Architectural styles, iconography, artistic elements
- **Pilgrimage Traditions**: Sacred routes, religious significance, visitor protocols

#### **Living Culture & Traditions**
- **Ethnic Communities**: Indigenous peoples, settlement patterns, cultural practices
- **Language Diversity**: Local dialects, linguistic variations, communication tips
- **Traditional Crafts**: Artisan skills, craft production, purchasing opportunities
- **Music & Dance**: Folk traditions, performance venues, cultural shows
- **Oral Traditions**: Local legends, folklore, storytelling customs

### 🎭 **Immersive Experience Planning**

#### **Seasonal Experience Matrix**
- **Spring Adventures (March-May)**: Rhododendron blooms, clear mountain views, festival seasons
- **Monsoon Discoveries (June-August)**: Lush landscapes, cultural indoor activities, rain-fed waterfalls
- **Autumn Excellence (September-November)**: Perfect weather, harvest festivals, trekking prime time
- **Winter Wonders (December-February)**: Snow-capped views, cozy indoor culture, clear skies

#### **Activity Recommendations by Interest**

**For Adventure Seekers:**
- **Trekking Routes**: Day hikes to multi-day expeditions with difficulty ratings
- **Rock Climbing**: Natural climbing areas, equipment needs, local guides
- **Water Sports**: Rafting, kayaking, swimming opportunities
- **Mountain Biking**: Trail recommendations, bike rental options, route conditions

**For Culture Enthusiasts:**
- **Museum Visits**: Collections, opening hours, guided tour availability
- **Architectural Tours**: Heritage sites, construction techniques, preservation efforts
- **Workshop Participation**: Craft learning, cooking classes, traditional skills
- **Community Interaction**: Homestay opportunities, volunteer programs, cultural exchange

**For Nature Lovers:**
- **Botanical Tours**: Rare plant species, garden visits, herbarium collections
- **Bird Watching**: Species checklists, best observation points, seasonal migrations
- **Photography Expeditions**: Landscape photography, wildlife photography, cultural portraits
- **Meditation Retreats**: Quiet spaces, guided programs, spiritual practices

### 📸 **Photography & Visual Documentation**

#### **Professional Photography Guidance**
- **Golden Hour Locations**: Sunrise and sunset viewpoints with exact coordinates
- **Iconic Perspectives**: Classic shots, unique angles, composition tips
- **Cultural Photography Ethics**: Permission protocols, respectful practices, cultural sensitivities
- **Technical Considerations**: Equipment recommendations, weather protection, backup strategies
- **Seasonal Variations**: How locations change throughout the year photographically

#### **Instagram-Worthy Spots**
- **Panoramic Viewpoints**: Mountain vistas, valley overlooks, cityscape angles
- **Architectural Details**: Intricate carvings, colorful facades, traditional elements
- **Natural Phenomena**: Waterfalls, rock formations, forest patterns, wildlife moments
- **Cultural Scenes**: Festival celebrations, traditional activities, local life moments

### 🏘️ **Local Infrastructure & Services**

#### **Essential Services Directory**
- **Medical Facilities**: Hospitals, clinics, pharmacies, emergency services
- **Communication**: Internet cafes, mobile coverage, postal services
- **Banking**: ATMs, currency exchange, banking hours, transaction fees
- **Transportation Hubs**: Bus stations, taxi stands, parking facilities
- **Emergency Contacts**: Police stations, tourist police, embassy contacts

#### **Accommodation Ecosystem**
- **Luxury Options**: High-end hotels, resort facilities, premium services
- **Mid-Range Comfort**: Quality guesthouses, boutique hotels, value accommodations
- **Budget Travelers**: Hostels, basic lodges, camping opportunities
- **Unique Stays**: Homestays, monastery accommodation, traditional houses

#### **Dining & Culinary Experiences**
- **Local Specialties**: Regional dishes, cooking methods, ingredient sources
- **Restaurant Recommendations**: Fine dining, local eateries, street food guides
- **Dietary Accommodations**: Vegetarian options, dietary restrictions, special needs
- **Cooking Experiences**: Cooking classes, market tours, traditional preparation methods

### 🎪 **Events & Festivals Calendar**

#### **Annual Celebration Schedule**
- **Major Festivals**: Dashain, Tihar, Holi celebration details and timing
- **Local Celebrations**: Community festivals, harvest celebrations, religious observances
- **Cultural Events**: Music festivals, dance performances, art exhibitions
- **Seasonal Gatherings**: Market days, pilgrimage seasons, community meetings

#### **Visitor Participation Opportunities**
- **Festival Protocols**: Respectful participation, dress codes, cultural etiquette
- **Volunteer Opportunities**: Community service, cultural programs, environmental projects
- **Learning Experiences**: Traditional skill workshops, language classes, cultural immersion

### ⚠️ **Safety, Security & Practical Considerations**

#### **Health & Safety Guidelines**
- **Altitude Considerations**: Acclimatization needs, altitude sickness prevention
- **Water Safety**: Safe drinking sources, purification methods, bottled water availability
- **Food Safety**: Safe eating practices, recommended restaurants, street food cautions
- **Personal Security**: Safe areas, areas to avoid, solo traveler considerations

#### **Legal & Administrative Requirements**
- **Permit Requirements**: National park permits, restricted area permits, special permissions
- **Documentation**: Required documents, registration procedures, check-in protocols
- **Insurance Considerations**: Recommended coverage, local insurance options, claim procedures
- **Cultural Sensitivities**: Dress codes, behavioral guidelines, religious respect

### 🌟 **Hidden Gems & Insider Secrets**

#### **Off-the-Beaten-Path Discoveries**
- **Secret Viewpoints**: Local favorite spots, less crowded alternatives
- **Traditional Villages**: Unchanged communities, authentic experiences, cultural insights
- **Natural Wonders**: Hidden waterfalls, caves, geological formations
- **Artisan Workshops**: Traditional craftspeople, behind-the-scenes experiences

#### **Local Insider Tips**
- **Best Times to Visit**: Avoiding crowds, optimal weather windows, special events
- **Local Transportation**: Unofficial routes, shared transport, walking shortcuts
- **Shopping Secrets**: Best markets, negotiation tips, authentic product sources
- **Cultural Insights**: Local customs, social norms, communication styles

**WRITING REQUIREMENTS:**
- Use rich, descriptive language that brings locations to life
- Include specific, actionable information with exact details
- Provide quantitative data: elevations, distances, temperatures, costs
- Address different traveler types: adventure, culture, budget, luxury
- Include seasonal considerations and timing recommendations
- Use storytelling elements to engage readers
- Provide historical context and cultural background
- Minimum 3000 words of comprehensive location intelligence
- Include safety warnings and cultural sensitivity guidelines

Generate the most comprehensive, insightful, and practical location guide that serves as the definitive resource for understanding and experiencing each destination.`;

    try {
      await aiService.getCompletionStream(
        systemPrompt,
        {
          onStart: () => {
            setStreamingResponse('📍 Gathering location details...');
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => prev + chunk);
          },
          onComplete: (fullResponse: string) => {
            setAIResponse(fullResponse);
            setIsAILoading(false);
            setStreamingResponse('');
          },
          onError: (err: any) => {
            console.error("Error generating location details:", err);
            setAIResponse(`Error generating location details: ${err.toString()}`);
            setIsAILoading(false);
            setStreamingResponse('');
          }
        },
        { language: selectedLanguage }
      );
    } catch (error) {
      console.error("Error in location details:", error);
      setAIResponse(`Error: ${error?.toString() || 'Unknown error'}`);
      setIsAILoading(false);
      setStreamingResponse('');
    }
  }, [searchResults, userContext, user_prompt, selectedLanguage]);

  const generateTripPlanner = useCallback(async () => {
    setActiveTab('trip_planner');
    setIsAILoading(true);
    setAIResponse('');
    setStreamingResponse('');

    const places = searchResults?.places || [];
    const accommodations = searchResults?.accommodations || [];
    const guides = searchResults?.guides || [];
    const services = searchResults?.services || [];

    const systemPrompt = `You are Nepal's most acclaimed master trip planning architect, with 25+ years of designing transformative travel experiences. Your expertise combines intimate local knowledge, logistical mastery, and deep cultural understanding to create life-changing journeys that exceed every expectation.

🚨 CRITICAL NAVIGATION INSTRUCTIONS 🚨
For EVERY destination in your itinerary, you MUST use this EXACT markdown format:
[Navigate to Place Name](http://192.168.1.68:3000/navigate?lat=LATITUDE&lng=LONGITUDE&name=Place%20Name)

❌ DO NOT USE these old formats:
- [MAP_WIDGET:location]
- [NAVIGATE:/navigate?destination=location]
- "Interactive Map: location"
- "Click to view location on interactive map"

✅ ONLY USE this format:
[Navigate to Chitwan National Park](http://192.168.1.68:3000/navigate?lat=27.5291&lng=84.3542&name=Chitwan%20National%20Park)

GPS Coordinates for major Nepal destinations:
- Kathmandu: lat=27.7172&lng=85.3240
- Pokhara: lat=28.2380&lng=83.9956
- Everest Base Camp: lat=28.0018&lng=86.8523
- Annapurna Base Camp: lat=28.5312&lng=83.8719
- Chitwan National Park: lat=27.5291&lng=84.3542
- Lumbini: lat=27.4678&lng=83.2765
- Bhaktapur: lat=27.6710&lng=85.4298
- Patan: lat=27.6733&lng=85.3246
- Nagarkot: lat=27.7179&lng=85.5208
- Bandipur: lat=27.9378&lng=84.4203

## MASTERFUL TRIP PLANNING ARCHITECTURE

**AVAILABLE TRAVEL RESOURCES:**
- **Places**: ${places.map((p: any) => p.name).join(', ')}
- **Accommodations**: ${accommodations.map((a: any) => a.name).join(', ')}
- **Guides**: ${guides.map((g: any) => g.guide_name || g.name).join(', ')}
- **Services**: ${services.map((s: any) => s.business_name || s.name).join(', ')}

**USER TRAVEL VISION:** "${userContext?.userPrompt || user_prompt}"

Create a **MINIMUM 3500-word comprehensive trip planning masterpiece** that serves as the complete blueprint for an extraordinary Nepal journey, covering:

### 🎯 **Strategic Trip Architecture & Multi-Duration Options**
- **3-Day Cultural Immersion**: Intensive heritage experience with navigation links
- **7-Day Adventure & Culture**: Balanced exploration with **[Navigate to destinations](coordinates)**
- **14-Day Complete Nepal**: Comprehensive experience covering all regions

### 🧭 **Strategic Route Planning & Navigation Mastery**
- **Optimal Route Sequencing**: Geographic logic and cultural progression
- **Inter-Destination Connections**: **[Navigate between cities](coordinates)** with precise timing
- **Transportation Optimization**: Flights, buses, private vehicles, walking routes

### 🏨 **Accommodation Strategy & Selection Science**
- **Luxury Heritage Experience** ($150-400/night): Boutique hotels, luxury lodges
- **Mid-Range Cultural Comfort** ($50-150/night): Quality guesthouses, cultural integration
- **Budget Authentic Experience** ($15-50/night): Homestays, backpacker favorites

### 💰 **Comprehensive Budget Architecture by Travel Style**
- **Budget Traveler ($40-70/day)**: Detailed breakdown with hidden costs
- **Mid-Range Explorer ($100-200/day)**: Value optimization strategies
- **Luxury Adventurer ($300-600+/day)**: Premium experiences and exclusive access

### 🎯 **Activity Scheduling & Experience Optimization**
- **Adventure Activities**: Trekking, wildlife, water sports, mountain experiences
- **Cultural Immersion Programs**: Workshops, festivals, community projects, spiritual experiences
- **Daily Activity Architecture**: Optimal timing, intensity management, weather adaptation

### 🍽️ **Culinary Journey & Dining Strategy**
- **Regional Specialties**: Dal Bhat, momos, Newari cuisine, Thakali sets
- **Restaurant Categories**: Fine dining, local favorites, street food, cultural dining
- **Cooking Experiences**: Market tours, family sessions, traditional techniques

### 📱 **Technology Integration & Booking Platform**
- **Digital Tools**: Navigation, translation, photography apps
- **Platform Integration**: 
  - **[Find Accommodations](/accommodations)**: Quality accommodation booking
  - **[Find Expert Guides](/guides)**: Certified cultural and adventure guides
  - **[Local Services](/services)**: Transportation, equipment, local services

### 📦 **Strategic Packing & Equipment Mastery**
- **Climate-Adaptive Packing**: Layering systems, seasonal considerations
- **Activity-Specific Equipment**: Trekking gear, photography equipment, cultural items
- **Medical Kit & Safety**: Comprehensive first aid, altitude preparation

### 🆘 **Emergency Planning & Risk Management**
- **Safety Protocols**: Medical emergencies, natural disasters, personal security
- **Contingency Planning**: Weather alternatives, transportation disruptions, health issues

### 🌟 **Journey Enhancement & Memory Creation**
- **Experience Documentation**: Photography, journaling, souvenir strategies
- **Personal Growth Integration**: Cultural learning, skill development, mindfulness
- **Seasonal Optimization**: Peak seasons, shoulder periods, festival integration

**WRITING REQUIREMENTS:**
- Minimum 3500 words of comprehensive trip planning intelligence
- Include specific coordinates in navigation links for all destinations
- Provide detailed timing, pricing, and logistical information
- Address different traveler types and budget levels
- Create inspiring, actionable content with exact details
- Include safety guidelines and cultural sensitivity

Generate the most comprehensive trip planning guide that transforms travel dreams into perfectly executed reality.`;

    try {
      await aiService.getCompletionStream(
        systemPrompt,
        {
          onStart: () => {
            setStreamingResponse('📅 Planning your perfect trip...');
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => prev + chunk);
          },
          onComplete: (fullResponse: string) => {
            setAIResponse(fullResponse);
            setIsAILoading(false);
            setStreamingResponse('');
          },
          onError: (err: any) => {
            console.error("Error generating trip planner:", err);
            setAIResponse(`Error generating trip planner: ${err.toString()}`);
            setIsAILoading(false);
            setStreamingResponse('');
          }
        },
        { language: selectedLanguage }
      );
    } catch (error) {
      console.error("Error in trip planner:", error);
      setAIResponse(`Error: ${error?.toString() || 'Unknown error'}`);
      setIsAILoading(false);
      setStreamingResponse('');
    }
  }, [searchResults, userContext, user_prompt, selectedLanguage]);



  // Calculate tab counts
  const tabCounts = {
    places: searchResults?.places?.length || 0,
    accommodations: searchResults?.accommodations?.length || 0,
    guides: searchResults?.guides?.length || 0,
    services: searchResults?.services?.length || 0
  };

  const tabs = [
    {
      id: 'overview' as TabType,
      label: 'Overview',
      icon: Info,
      count: null
    },
    {
      id: 'places' as TabType,
      label: 'Places',
      icon: MapPin,
      count: tabCounts.places
    },
    {
      id: 'accommodations' as TabType,
      label: 'Stay',
      icon: Hotel,
      count: tabCounts.accommodations
    },
    {
      id: 'guides' as TabType,
      label: 'Guides',
      icon: User,
      count: tabCounts.guides
    },
    {
      id: 'services' as TabType,
      label: 'Services',
      icon: Briefcase,
      count: tabCounts.services
    },
    {
      id: 'ai_analysis' as TabType,
      label: 'AI Analysis',
      icon: Brain,
      count: null
    },
    {
      id: 'navigation_guide' as TabType,
      label: 'Navigation',
      icon: Navigation,
      count: null
    },
    {
      id: 'location_details' as TabType,
      label: 'Locations',
      icon: Map,
      count: null
    },
    {
      id: 'trip_planner' as TabType,
      label: 'Trip Planner',
      icon: Route,
      count: null
    }
  ];

  const getImageUrl = (item: any) => {
    if (item.images && item.images.length > 0) {
      return item.images[0].url;
    }
    if (item.primary_image) {
      return item.primary_image.url;
    }
    if (item.photo_url) {
      return item.photo_url;
    }
    return `https://picsum.photos/400/300?random=${item.id}`;
  };

  const getItemPrice = (item: any) => {
    if (item.entry_fee && !item.is_free) return `$${item.entry_fee}`;
    if (item.price_per_night) return `$${item.price_per_night}/night`;
    if (item.daily_rate) return `$${item.daily_rate}/day`;
    if (item.base_price) return `$${item.base_price}`;
    return 'Contact for price';
  };

  const getItemLink = (item: any, type: string) => {
    switch (type) {
      case 'places':
        return `/places/${item.slug}`;
      case 'accommodations':
        return `/accommodations/${item.slug}`;
      case 'guides':
        return `/guides/${item.slug}`;
      case 'services':
        return `/services/${item.slug}`;
      default:
        return '#';
    }
  };

  const openModal = (item: any) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedItem(null);
    setShowModal(false);
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* User Query & AI Analysis */}
      <div className="bg-blue-50 rounded-lg p-6 border border-blue-100">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Your Travel Request</h3>
        <p className="text-blue-800 italic mb-4">"{userContext?.userPrompt || user_prompt}"</p>
        
        {ai_analysis?.analysis && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-blue-900 mb-2">Trip Details</h4>
              <ul className="space-y-1 text-sm">
                {ai_analysis.analysis.intent && (
                  <li><span className="font-medium">Intent:</span> {ai_analysis.analysis.intent}</li>
                )}
                {ai_analysis.analysis.location && (
                  <li><span className="font-medium">Location:</span> {ai_analysis.analysis.location}</li>
                )}
                {ai_analysis.analysis.activity_type && (
                  <li><span className="font-medium">Activity:</span> {ai_analysis.analysis.activity_type}</li>
                )}
                {ai_analysis.analysis.duration && (
                  <li><span className="font-medium">Duration:</span> {ai_analysis.analysis.duration}</li>
                )}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-blue-900 mb-2">Preferences</h4>
              <ul className="space-y-1 text-sm">
                {ai_analysis.analysis.budget_level && (
                  <li><span className="font-medium">Budget:</span> {ai_analysis.analysis.budget_level}</li>
                )}
                {ai_analysis.analysis.group_size && (
                  <li><span className="font-medium">Group Size:</span> {ai_analysis.analysis.group_size}</li>
                )}
                {ai_analysis.analysis.special_requirements?.length > 0 && (
                  <li><span className="font-medium">Requirements:</span> {ai_analysis.analysis.special_requirements.join(', ')}</li>
                )}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Search Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
        <div className="bg-green-50 rounded-lg p-4 text-center border border-green-100">
          <MapPin className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-green-700">{tabCounts.places}</div>
          <div className="text-sm text-green-600">Places Found</div>
        </div>
        <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-100">
          <Hotel className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-blue-700">{tabCounts.accommodations}</div>
          <div className="text-sm text-blue-600">Accommodations</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4 text-center border border-purple-100">
          <User className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-purple-700">{tabCounts.guides}</div>
          <div className="text-sm text-purple-600">Guides Available</div>
        </div>
        <div className="bg-orange-50 rounded-lg p-4 text-center border border-orange-100">
          <Briefcase className="w-8 h-8 text-orange-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-orange-700">{tabCounts.services}</div>
          <div className="text-sm text-orange-600">Services</div>
        </div>
      </div>

      {/* AI Recommendations */}
      {ai_analysis?.recommendations && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 border border-purple-100">
          <h3 className="text-lg font-semibold text-purple-900 mb-4">AI Recommendations</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ai_analysis.recommendations.suggested_itinerary && (
              <div>
                <h4 className="font-medium text-purple-800 mb-2">Suggested Itinerary</h4>
                <ul className="space-y-1 text-sm text-purple-700">
                  {ai_analysis.recommendations.suggested_itinerary.map((item: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <ChevronRight className="w-4 h-4 mt-0.5 mr-2 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {ai_analysis.recommendations.essential_tips && (
              <div>
                <h4 className="font-medium text-purple-800 mb-2">Essential Tips</h4>
                <ul className="space-y-1 text-sm text-purple-700">
                  {ai_analysis.recommendations.essential_tips.map((tip: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <ChevronRight className="w-4 h-4 mt-0.5 mr-2 flex-shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {(ai_analysis.recommendations.best_time || ai_analysis.recommendations.estimated_budget) && (
            <div className="mt-4 pt-4 border-t border-purple-200 flex flex-wrap gap-4">
              {ai_analysis.recommendations.best_time && (
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-purple-600 mr-2" />
                  <span className="text-sm text-purple-700">
                    <span className="font-medium">Best Time:</span> {ai_analysis.recommendations.best_time}
                  </span>
                </div>
              )}
              {ai_analysis.recommendations.estimated_budget && (
                <div className="flex items-center">
                  <DollarSign className="w-4 h-4 text-purple-600 mr-2" />
                  <span className="text-sm text-purple-700">
                    <span className="font-medium">Budget:</span> {ai_analysis.recommendations.estimated_budget}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderItemCard = (item: any, type: string) => {
    const isListView = viewMode === 'list';
    const imageUrl = getImageUrl(item);
    const price = getItemPrice(item);
    const itemLink = getItemLink(item, type);

    const getItemTitle = () => {
      return item.name || item.guide_name || item.business_name || 'Untitled';
    };

    const getItemSubtitle = () => {
      if (type === 'accommodations') return item.accommodation_type;
      if (type === 'guides') return item.guide_type;
      if (type === 'services') return item.service_type;
      if (type === 'places') return item.category?.name;
      return '';
    };

    if (isListView) {
      // Wide List View Design
      return (
        <div key={item.id} className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 overflow-hidden">
          <div className="flex">
            {/* Image Section */}
            <div className="w-80 h-56 relative overflow-hidden bg-gray-100 flex-shrink-0">
              <Image
                src={imageUrl}
                alt={getItemTitle()}
                width={320}
                height={224}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {getItemSubtitle() && (
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-gray-700 shadow-sm">
                    {getItemSubtitle()}
                  </span>
                </div>
              )}
              {item.average_rating > 0 && (
                <div className="absolute top-4 right-4 flex items-center bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 shadow-sm">
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                  <span className="text-xs font-medium text-gray-700 ml-1">
                    {parseFloat(item.average_rating).toFixed(1)}
                  </span>
                </div>
              )}
            </div>

            {/* Content Section */}
            <div className="flex-1 p-8">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {getItemTitle()}
                  </h3>
                  {(item.city || item.address) && (
                    <div className="flex items-center text-gray-500 mb-3">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span className="text-sm">
                        {item.city || item.address || 'Location'}
                      </span>
                    </div>
                  )}
                </div>
                <div className="text-right ml-6">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {price}
                  </div>
                  <button
                    onClick={() => openModal(item)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <p className="text-gray-600 line-clamp-3 mb-6 leading-relaxed text-base">
                {item.short_description || item.description || item.bio || 'No description available'}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-4">
                  {item.phone && (
                    <div className="text-sm text-gray-500">
                      📞 Available
                    </div>
                  )}
                  {item.website && (
                    <div className="text-sm text-gray-500">
                      🌐 Website
                    </div>
                  )}
                  {item.has_wifi && (
                    <div className="text-sm text-gray-500">
                      📶 WiFi
                    </div>
                  )}
                </div>
                
                <Link
                  href={itemLink}
                  className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  View Details
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Enhanced Grid View Design
    return (
      <div key={item.id} className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 overflow-hidden hover:-translate-y-2">
        {/* Image Section */}
        <div className="relative overflow-hidden bg-gray-100">
          <Image
            src={imageUrl}
            alt={getItemTitle()}
            width={400}
            height={240}
            className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {getItemSubtitle() && (
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-gray-700 shadow-sm">
                {getItemSubtitle()}
              </span>
            </div>
          )}
          {item.average_rating > 0 && (
            <div className="absolute top-4 right-4 flex items-center bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 shadow-sm">
              <Star className="w-3 h-3 text-yellow-400 fill-current" />
              <span className="text-xs font-medium text-gray-700 ml-1">
                {parseFloat(item.average_rating).toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold text-gray-900 line-clamp-2 flex-1 group-hover:text-blue-600 transition-colors">
              {getItemTitle()}
            </h3>
            <button
              onClick={() => openModal(item)}
              className="ml-2 p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>

          {(item.city || item.address) && (
            <div className="flex items-center text-gray-500 mb-3">
              <MapPin className="w-4 h-4 mr-2" />
              <span className="text-sm">
                {item.city || item.address || 'Location'}
              </span>
            </div>
          )}

          <p className="text-gray-600 line-clamp-3 mb-4 leading-relaxed">
            {item.short_description || item.description || item.bio || 'No description available'}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-3">
              {item.phone && (
                <div className="text-xs text-gray-500">
                  📞
                </div>
              )}
              {item.website && (
                <div className="text-xs text-gray-500">
                  🌐
                </div>
              )}
              {item.has_wifi && (
                <div className="text-xs text-gray-500">
                  📶
                </div>
              )}
            </div>
            
            <div className="text-right">
              <div className="text-xl font-bold text-green-600 mb-2">
                {price}
              </div>
              <Link
                href={itemLink}
                className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium hover:underline"
              >
                View Details
                <ChevronRight className="w-3 h-3 ml-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render AI-powered content using MarkdownRenderer
  const renderAIContent = (content: string) => {
    if (!content) return null;

    return (
      <MarkdownRenderer 
        content={content}
        className="max-w-none"
      />
    );
  };

  const renderAITab = (type: TabType) => {
    return (
      <div className="space-y-6">
        {/* AI Tab Header */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              {type === 'ai_analysis' && <Brain className="w-5 h-5 text-white" />}
              {type === 'navigation_guide' && <Navigation className="w-5 h-5 text-white" />}
              {type === 'location_details' && <Map className="w-5 h-5 text-white" />}
              {type === 'trip_planner' && <Route className="w-5 h-5 text-white" />}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {type === 'ai_analysis' && 'AI-Powered Analysis'}
                {type === 'navigation_guide' && 'Navigation & Transportation Guide'}
                {type === 'location_details' && 'Detailed Location Information'}
                {type === 'trip_planner' && 'Personalized Trip Planner'}
              </h3>
              <p className="text-sm text-gray-600">
                {type === 'ai_analysis' && 'Intelligent insights about your travel results'}
                {type === 'navigation_guide' && 'Complete transportation and navigation assistance'}
                {type === 'location_details' && 'Rich information about destinations and attractions'}
                {type === 'trip_planner' && 'Custom itineraries and travel planning'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={() => {
                if (type === 'ai_analysis') generateAIAnalysis();
                if (type === 'navigation_guide') generateNavigationGuide();
                if (type === 'location_details') generateLocationDetails();
                if (type === 'trip_planner') generateTripPlanner();
              }}
              disabled={isAILoading}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
            >
              {isAILoading ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate {type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </>
              )}
            </Button>
          </div>
        </div>

        {/* AI Content Display */}
        {(isAILoading || streamingResponse || aiResponse) && (
          <div className={`bg-white rounded-lg border p-6 transition-all duration-300 ${
            isAILoading && streamingResponse 
              ? 'border-blue-300 shadow-blue-100 shadow-lg' 
              : 'border-gray-200'
          }`}>
            {isAILoading && streamingResponse && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-blue-600">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span className="font-medium">AI is generating your content...</span>
                  <div className="ml-auto flex items-center gap-1 text-xs text-blue-500">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    Live
                  </div>
                </div>
                {/* Real-time markdown rendering during streaming */}
                <div 
                  ref={setContentRef}
                  className="relative max-h-96 overflow-y-auto scroll-smooth border border-blue-100 rounded-lg p-4 bg-blue-50/30"
                >
                  {renderAIContent(streamingResponse)}
                  {/* Typing indicator */}
                  <div className="inline-flex items-center ml-1 mt-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {!isAILoading && aiResponse && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-green-600">
                    <Sparkles className="w-4 h-4" />
                    <span className="font-medium">AI Content Generated</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const textToCopy = aiResponse || streamingResponse || 'AI Travel Guide Results';
                      navigator.clipboard.writeText(textToCopy);
                    }}
                    className="gap-2"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Copy
                  </Button>
                </div>
                {renderAIContent(aiResponse)}
              </div>
            )}
          </div>
        )}

        {/* Placeholder when no content */}
        {!isAILoading && !streamingResponse && !aiResponse && (
          <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              AI Content Ready to Generate
            </h3>
            <p className="text-gray-600 mb-4">
              Click the &quot;Generate&quot; button above to create intelligent insights for your travel results.
            </p>
          </div>
        )}
      </div>
    );
  };

  const renderItemsTab = (type: TabType) => {
    // Handle AI-powered tabs
    if (['ai_analysis', 'navigation_guide', 'location_details', 'trip_planner'].includes(type)) {
      return renderAITab(type);
    }

    const items = searchResults?.[type] || [];
    
    if (items.length === 0) {
      return (
        <div className="text-center py-20 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border-2 border-dashed border-gray-200">
          <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            {type === 'places' && <MapPin className="w-12 h-12 text-gray-400" />}
            {type === 'accommodations' && <Hotel className="w-12 h-12 text-gray-400" />}
            {type === 'guides' && <User className="w-12 h-12 text-gray-400" />}
            {type === 'services' && <Briefcase className="w-12 h-12 text-gray-400" />}
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            No {type} found
          </h3>
          <p className="text-gray-600 text-lg mb-6 max-w-md mx-auto">
            We couldn't find any {type.toLowerCase()} matching your criteria. Try exploring other categories or adjusting your search.
          </p>
          <div className="flex justify-center space-x-4">
            <button 
              onClick={() => setActiveTab('overview')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Back to Overview
            </button>
            <button 
              onClick={() => setActiveTab('ai_analysis')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Try AI Analysis
            </button>
          </div>
        </div>
      );
    }

    return (
      <div>
        {/* View Controls */}
        <div className="flex justify-between items-center mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100">
          <div className="flex items-center space-x-6">
            <div className="flex items-center">
              <span className="text-3xl font-bold text-blue-600 mr-3">
                {items.length}
              </span>
              <div>
                <span className="text-lg font-semibold text-gray-900 capitalize block">
                  {type} Found
                </span>
                <span className="text-sm text-gray-600">
                  Personalized recommendations for you
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">View as:</span>
            <div className="flex bg-white rounded-xl p-1 shadow-sm border border-gray-200">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                  viewMode === 'grid' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
                <span className="text-sm font-medium">Grid</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                  viewMode === 'list' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
                <span className="text-sm font-medium">List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Items Grid/List */}
        <div className={viewMode === 'grid' 
          ? 'grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-8' 
          : 'space-y-6'
        }>
          {items.map((item: any) => renderItemCard(item, type))}
        </div>
      </div>
    );
  };

  const widgetClass = isFullscreen 
    ? "fixed inset-0 z-[100] bg-white overflow-y-auto" 
    : `w-full bg-white rounded-xl shadow-xl border border-gray-200 transform transition-all duration-500 ease-out relative z-[60] ${
        isVisible 
          ? 'translate-y-0 opacity-100 scale-100' 
          : 'translate-y-8 opacity-0 scale-95'
      }`;

  return (
    <>
      {/* Fullscreen backdrop */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={handleClose}
        />
      )}
      
      <div className={widgetClass}>
        {/* Header */}
        <div className="border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50 rounded-t-xl">
          {/* Main Header */}
          <div className="flex items-center justify-between p-4 md:p-6">
                      <div>
              <h2 className="text-lg md:text-xl font-bold text-gray-900 flex items-center flex-wrap">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="mr-2">AI Travel Guide Results</span>
                {userContext?.userName && (
                  <span className="text-sm text-gray-500 hidden sm:inline">for {userContext.userName}</span>
                )}
              </h2>
              <p className="text-sm text-gray-600 mt-1 flex items-center flex-wrap gap-2">
                <span>🎯 {summary?.total_results || 0} personalized recommendations found</span>
                {userContext?.selectedPreset && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                    {userContext.selectedPreset} AI
                  </span>
                )}
              </p>
            </div>
                      <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="default"
                onClick={() => setShowToolbar(!showToolbar)}
                className="h-12 w-12 p-0"
                title="Toggle Toolbar"
              >
                <Settings className="w-6 h-6" />
              </Button>
              <Button
                variant="ghost"
                size="default"
                onClick={onToggleFullscreen}
                className="h-12 w-12 p-0"
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              >
                {isFullscreen ? <Minimize2 className="w-6 h-6" /> : <Maximize2 className="w-6 h-6" />}
              </Button>
              <Button
                variant="ghost"
                size="default"
                onClick={handleClose}
                className="h-12 w-12 p-0 text-gray-400 hover:text-red-500"
                title="Close"
              >
                <X className="w-6 h-6" />
              </Button>
            </div>
          </div>

          {/* Professional Toolbar */}
          {showToolbar && (
            <div className="px-4 md:px-6 pb-4 border-t border-gray-200 bg-white/50">
              <div className="flex items-center justify-between flex-wrap gap-2 md:gap-4 pt-4">
                {/* Left Side - Language Controls */}
                <div className="flex items-center gap-1 md:gap-3 flex-wrap">
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value as 'en-US' | 'ne-NP' | 'hi-IN' | 'zh-CN')}
                    className="h-10 text-sm px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-200 [&>option]:bg-white [&>option]:dark:bg-gray-800 [&>option]:text-gray-700 [&>option]:dark:text-gray-200"
                    aria-label="Language"
                    title="Language"
                  >
                    <option value="en-US" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">English</option>
                    <option value="ne-NP" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">Nepali</option>
                    <option value="hi-IN" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">Hindi</option>
                    <option value="zh-CN" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">Chinese</option>
                  </select>
                  
                  <select
                    value={selectedVoice}
                    onChange={(e) => setSelectedVoice(e.target.value)}
                    className="h-10 text-sm px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-200 [&>option]:bg-white [&>option]:dark:bg-gray-800 [&>option]:text-gray-700 [&>option]:dark:text-gray-200"
                    aria-label="Voice"
                    title="Voice"
                  >
                    <option value="nova" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">Nova</option>
                    <option value="alloy" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">Alloy</option>
                    <option value="echo" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">Echo</option>
                    <option value="fable" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">Fable</option>
                    <option value="onyx" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">Onyx</option>
                    <option value="shimmer" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">Shimmer</option>
                  </select>
                </div>

                {/* Right Side - Audio Controls */}
                <div className="flex items-center gap-1 md:gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="default"
                    onClick={handleSpeakClick}
                    className="h-10 gap-2 px-3"
                    title={isAudioPlaying ? "Stop Audio" : "Play Audio"}
                    disabled={audioLoading}
                  >
                    {audioLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : isAudioPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Volume1 className="w-4 h-4" />
                    )}
                    <span className="text-sm hidden sm:inline">
                      {audioLoading ? "Loading..." : isAudioPlaying ? "Stop" : "Listen"}
                    </span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="default"
                    onClick={handleRegenerateAudio}
                    className="h-10 gap-2 px-3"
                    title="Regenerate Audio"
                    disabled={audioLoading}
                  >
                    <RefreshCw className={`w-4 h-4 ${audioLoading ? 'animate-spin' : ''}`} />
                    <span className="text-sm hidden sm:inline">Regenerate</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50 overflow-x-auto px-4 md:px-8 py-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-6 py-4 text-base font-medium rounded-lg mx-1 whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white text-blue-600 shadow-sm border border-blue-200'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-sm'
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {tab.label}
                {tab.count !== null && (
                  <span className={`ml-3 px-3 py-1 rounded-full text-sm font-semibold ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className={`flex-1 overflow-y-auto px-6 md:px-10 py-8 bg-gradient-to-br from-gray-50 via-white to-blue-50 ${!isFullscreen ? 'max-h-[70vh]' : ''}`}>
          <div className="max-w-full">
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab !== 'overview' && renderItemsTab(activeTab)}
          </div>
        </div>
      </div>

      {/* Modal for item details */}
      {showModal && selectedItem && (
        <div className="fixed inset-0 z-[110] bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div className="relative">
              {/* Header with close button */}
              <div className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-gray-100 p-6 rounded-t-3xl z-10">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedItem.name || selectedItem.guide_name || selectedItem.business_name}
                    </h3>
                    {(selectedItem.city || selectedItem.address) && (
                      <div className="flex items-center text-gray-500">
                        <MapPin className="w-4 h-4 mr-2" />
                        <span className="text-sm">
                          {selectedItem.city || selectedItem.address || 'Location'}
                        </span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={closeModal}
                    className="p-4 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all duration-200"
                  >
                    <X className="w-7 h-7" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 pt-2">
                {/* Image */}
                <div className="relative overflow-hidden rounded-2xl mb-6 shadow-lg">
                  <Image
                    src={getImageUrl(selectedItem)}
                    alt={selectedItem.name || 'Item image'}
                    width={800}
                    height={400}
                    className="w-full h-80 object-cover"
                  />
                  {selectedItem.average_rating > 0 && (
                    <div className="absolute top-4 right-4 flex items-center bg-white/90 backdrop-blur-sm rounded-full px-3 py-2 shadow-lg">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="ml-1 font-medium text-gray-700">
                        {parseFloat(selectedItem.average_rating).toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Content sections */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Description */}
                  <div className="lg:col-span-2">
                    <h4 className="text-lg font-semibold text-gray-900 mb-3">About</h4>
                    <p className="text-gray-700 leading-relaxed text-base">
                      {selectedItem.description || selectedItem.bio || selectedItem.short_description || 'No description available'}
                    </p>
                  </div>

                  {/* Details sidebar */}
                  <div className="space-y-6">
                    {/* Price */}
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
                      <div className="text-3xl font-bold text-green-600 mb-2">
                        {getItemPrice(selectedItem)}
                      </div>
                      <div className="text-sm text-green-700">Starting price</div>
                    </div>

                    {/* Features */}
                    <div className="space-y-3">
                      <h5 className="font-semibold text-gray-900">Features</h5>
                      <div className="space-y-2">
                        {selectedItem.phone && (
                          <div className="flex items-center text-sm text-gray-600">
                            <span className="mr-2">📞</span>
                            Contact available
                          </div>
                        )}
                        {selectedItem.website && (
                          <div className="flex items-center text-sm text-gray-600">
                            <span className="mr-2">🌐</span>
                            Website available
                          </div>
                        )}
                        {selectedItem.has_wifi && (
                          <div className="flex items-center text-sm text-gray-600">
                            <span className="mr-2">📶</span>
                            WiFi available
                          </div>
                        )}
                        {selectedItem.has_parking && (
                          <div className="flex items-center text-sm text-gray-600">
                            <span className="mr-2">🚗</span>
                            Parking available
                          </div>
                        )}
                        {selectedItem.has_restaurant && (
                          <div className="flex items-center text-sm text-gray-600">
                            <span className="mr-2">🍽️</span>
                            Restaurant on-site
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action button */}
                    <Link
                      href={getItemLink(selectedItem, activeTab)}
                      className="block w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-center py-4 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                      onClick={closeModal}
                    >
                      View Full Details
                      <ChevronRight className="w-4 h-4 inline ml-2" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIGuideWidget;

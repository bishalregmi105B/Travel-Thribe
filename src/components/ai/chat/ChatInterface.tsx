"use client";

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Send, Bot, User, Loader2, Square, RefreshCw, Trash2,Volume1, Volume2, Play, Pause } from 'lucide-react';
import { ChatMessage } from '@/lib/ai-service';
import MarkdownRenderer from '../markdown/MarkdownRenderer';
import { motion, AnimatePresence } from 'framer-motion';
import aiService from '@/lib/ai-service';
import { API } from '@/config';

// shadcn/ui components
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
 
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

import '../styles/scrollbar.css';

// ChatMessage lai streaming properties sanga badhaaunu
interface ExtendedChatMessage extends ChatMessage {
  id: string;
  isStreaming?: boolean;
  status?: 'sending' | 'sent' | 'error';
  timestamp: number;
}

interface ChatInterfaceProps {
  systemPrompt?: string;
  title?: string;
  showHeader?: boolean;
  maxHeight?: string;
  pageType?: string;  
  contextData?: any;  
  apiUrl?: string;
  apiKey?: string;
  
  messages?: any[];
  chatInput?: string;
  setChatInput?: (input: string) => void;
  submitChatMessage?: () => void;
  isLoading?: boolean;
  isStreaming?: boolean;
  terminateStream?: () => void;
  streamingResponse?: string;
}

// Message ko laagi unique ID generate garne function
const generateMessageId = (): string => {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

const createMessage = (
  role: 'system' | 'user' | 'assistant', 
  content: string, 
  status: 'sending' | 'sent' | 'error' = 'sent'
): ExtendedChatMessage => ({
  id: generateMessageId(),
  role,
  content,
  timestamp: Date.now(),
  status
});

// LocalStorage ma messages save garna ko laagi key
const STORAGE_KEY = 'chat_interface_messages';

// Messages haru lai localStorage ma save garne function
const saveMessagesToStorage = (messages: ExtendedChatMessage[]): boolean => {
  try {
    const messagesToStore = messages.map(msg => ({
      ...msg,
      isStreaming: false
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messagesToStore));
    return true;
  } catch (error) {
    console.error('LocalStorage ma messages save garda error aayo:', error);
    return false;
  }
};

// LocalStorage bata messages load garne function
const loadMessagesFromStorage = (): ExtendedChatMessage[] | null => {
  try {
    const savedMessages = localStorage.getItem(STORAGE_KEY);
    if (!savedMessages) return null;
    
    const parsedMessages = JSON.parse(savedMessages);
    return parsedMessages.map((msg: any) => ({
      id: msg.id || generateMessageId(),
      role: msg.role as 'system' | 'user' | 'assistant',
      content: msg.content,
      timestamp: msg.timestamp || Date.now(),
      status: msg.status || 'sent'
    }));
  } catch (error) {
    console.error('LocalStorage bata messages load garda error aayo:', error);
    return null;
  }
};

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  systemPrompt = "You are a helpful AI assistant.",
  title = "AI Assistant",
  showHeader = false,
  maxHeight = "600px",
  pageType,
  contextData,
  apiUrl = API.BASE_URL,
  apiKey = API.KEY,
  
  messages: externalMessages,
  chatInput: externalChatInput,
  setChatInput: externalSetChatInput,
  submitChatMessage: externalSubmitChatMessage,
  isLoading: externalIsLoading,
  isStreaming: externalIsStreaming,
  terminateStream: externalTerminateStream,
  streamingResponse: externalStreamingResponse
}) => {
  const isControlled = externalMessages !== undefined;
  
  const [internalChatInput, setInternalChatInput] = useState('');
  const [internalMessages, setInternalMessages] = useState<ExtendedChatMessage[]>([]);
  const [internalIsLoading, setInternalIsLoading] = useState(false);
  const [internalIsStreaming, setInternalIsStreaming] = useState(false);
  const [internalStreamingResponse, setInternalStreamingResponse] = useState('');
  const [currentStreamingId, setCurrentStreamingId] = useState<string | null>(null);
  const [typingDots, setTypingDots] = useState('');
  
  const chatInput = isControlled ? externalChatInput || '' : internalChatInput;
  const messages = isControlled ? externalMessages : internalMessages;
  const isLoading = isControlled ? externalIsLoading || false : internalIsLoading;
  const isStreaming = isControlled ? externalIsStreaming || false : internalIsStreaming;
  const streamingResponse = isControlled ? externalStreamingResponse || '' : internalStreamingResponse;
  
  const setChatInput = isControlled ? externalSetChatInput || (() => {}) : setInternalChatInput;
  const setMessages = isControlled ? (() => {}) : setInternalMessages;
  const setIsLoading = isControlled ? (() => {}) : setInternalIsLoading;
  const setIsStreaming = isControlled ? (() => {}) : setInternalIsStreaming;
  const setStreamingResponse = isControlled ? (() => {}) : setInternalStreamingResponse;
  
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('nova');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const enhancedSystemPrompt = useMemo(() => {
    let prompt = systemPrompt;

    if (pageType && contextData) {
      prompt += "\n\nYou're currently helping with: " + pageType;
      
      // Add specific context based on page type
      switch(pageType) {
        case 'course':
          if (contextData.title) {
            prompt += `\nCourse: ${contextData.title}`;
          }
          if (contextData.topics?.length) {
            prompt += `\nTopics: ${contextData.topics.map((t: any) => t.title).join(', ')}`;
          }
          if (contextData.resources?.length) {
            prompt += `\nResources: ${contextData.resources.map((r: any) => r.title).join(', ')}`;
          }
          break;
          
        case 'blog':
          if (contextData.title) {
            prompt += `\nBlog: ${contextData.title}`;
          }
          if (contextData.category) {
            prompt += `\nCategory: ${contextData.category}`;
          }
          if (contextData.content) {
            const summary = contextData.content.substring(0, 200) + '...';
            prompt += `\nContent Summary: ${summary}`;
          }
          break;
          
        case 'quiz':
          if (contextData.topic_title) {
            prompt += `\nQuiz Topic: ${contextData.topic_title}`;
          }
          if (contextData.questions?.length) {
            prompt += `\nContains ${contextData.questions.length} questions`;
          }
          break;
          
        default:
          Object.entries(contextData).forEach(([key, value]) => {
            if (typeof value === 'string' && key !== 'id' && key !== 'description' && value) {
              prompt += `\n${key}: ${value}`;
            }
          });
      }
      
      prompt += "\n\nUse this context to provide more relevant assistance.";
    }
    
    return prompt;
  }, [systemPrompt, pageType, contextData]);
  
  // Prepare a detailed content string for AI context
  const contextForAI = useMemo(() => {
    if (!pageType || !contextData) return '';
    
    let content = '';
    
    switch(pageType) {
      case 'course':
        content = `Course: ${contextData.title || 'Untitled course'}\n`;
        if (contextData.description) {
          content += `Description: ${contextData.description}\n`;
        }
        if (contextData.topics?.length) {
          content += `Topics covered: ${contextData.topics.map((t: any) => 
            `${t.title}${t.description ? ` (${t.description.substring(0,50)}...)` : ''}`).join('; ')}\n`;
        }
        break;
        
      case 'blog':
        content = `Blog: ${contextData.title || 'Untitled blog'}\n`;
        if (contextData.author) {
          content += `Author: ${contextData.author}\n`;
        }
        if (contextData.content) {
          content += `Content: ${contextData.content.substring(0, 500)}...\n`;
        }
        break;
        
      case 'quiz':
        content = `Quiz on: ${contextData.topic_title || 'Unknown topic'}\n`;
        if (contextData.questions?.length) {
          content += `Number of questions: ${contextData.questions.length}\n`;
          content += `Question topics: ${contextData.questions.map((q: any) => q.question?.substring(0, 30)).join('; ')}\n`;
        }
        break;
        
      default:
        // For other types, create a simple text representation
        content = `Context for ${pageType}:\n`;
        Object.entries(contextData).forEach(([key, value]) => {
          if (typeof value === 'string' && value) {
            content += `${key}: ${value}\n`;
          }
        });
    }
    
    return content;
  }, [pageType, contextData]);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesInitialized = useRef(false);

  // Component mount huda messages initialize garne (uncontrolled mode ma matra)
  useEffect(() => {
    // Controlled mode ma initialization skip garne
    if (isControlled || messagesInitialized.current) return;
      const savedMessages = loadMessagesFromStorage();
    let initialMessages: ExtendedChatMessage[];
    
    if (savedMessages && savedMessages.length > 0) {
        // System message cha ki chaina ra up-to-date cha ki chaina check garne
      const systemMessageIndex = savedMessages.findIndex(msg => msg.role === 'system');
      
      if (systemMessageIndex >= 0) {
        // Update existing system message
        savedMessages[systemMessageIndex] = {
          ...savedMessages[systemMessageIndex],
          content: enhancedSystemPrompt
        };
        
        // Move system message to beginning if it's not there
        if (systemMessageIndex > 0) {
          const systemMessage = savedMessages.splice(systemMessageIndex, 1)[0];
          savedMessages.unshift(systemMessage);
        }
        
        initialMessages = savedMessages;
      } else {
        // Add system message at the beginning
        const systemMessage = createMessage('system', enhancedSystemPrompt);
        initialMessages = [systemMessage, ...savedMessages];
      }
    } else {
      // No saved messages, create initial system message
        const systemMessage = createMessage('system', enhancedSystemPrompt);
      initialMessages = [systemMessage];
    }
    
    setInternalMessages(initialMessages);
    saveMessagesToStorage(initialMessages);
    messagesInitialized.current = true;
    }, [enhancedSystemPrompt, isControlled]);

  // Auto-save messages whenever they change (only for uncontrolled mode)
  useEffect(() => {
    if (!isControlled && messagesInitialized.current && internalMessages.length > 0) {
      saveMessagesToStorage(internalMessages);
    }
  }, [internalMessages, isControlled]);
  
  // Implement typing animation effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isStreaming) {
      interval = setInterval(() => {
        setTypingDots(prev => {
          if (prev === '...') return '.';
          if (prev === '..') return '...';
          if (prev === '.') return '..';
          return '.';
        });
      }, 500);
    } else {
      setTypingDots('');
    }
    return () => clearInterval(interval);
  }, [isStreaming]);
  
  // Add streaming state debugging
  useEffect(() => {
    }, [isStreaming]);

  // Scroll to bottom when messages change
  useEffect(() => {
    // We need to scroll to bottom whenever:
    // 1. A new message is added
    // 2. Streaming content is updated
    // 3. Chat is cleared
    const scrollToBottom = () => {
      if (scrollContainerRef.current) {
        const sc = scrollContainerRef.current;
        sc.scrollTop = sc.scrollHeight;
        return;
      }
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }
    };

    // Call immediately for responsiveness
    scrollToBottom();
    
    // Also call after a slight delay to ensure DOM has fully updated
    const timeoutId = setTimeout(scrollToBottom, 150);
    return () => clearTimeout(timeoutId);
  }, [messages, streamingResponse, isStreaming]);

  // Auto-focus input field
  useEffect(() => {
    if (inputRef.current && !isLoading) {
      inputRef.current.focus();
    }
  }, [isLoading]);

  // Handle auto-resizing of textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 150)}px`;
    }
  }, [chatInput]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Terminate streaming response
  const terminateStream = () => {
    // If in controlled mode and external terminate function is provided, use it
    if (isControlled && externalTerminateStream) {
      externalTerminateStream();
      return;
    }
    
    if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    if (currentStreamingId) {
      setInternalMessages(current => 
        current.map(msg => 
          msg.id === currentStreamingId 
            ? { 
                ...msg, 
                content: msg.content || streamingResponse || "Message terminated.",
                status: 'sent', 
                isStreaming: false 
              }
            : msg
        )
      );
      
      setInternalStreamingResponse('');
      setCurrentStreamingId(null);
      setInternalIsLoading(false);
      setInternalIsStreaming(false);
    }
  };

  // Clear chat history
  const clearChat = () => {
      // Don't clear chat in controlled mode
    if (isControlled) {
      return;
    }
    
    // Cancel any ongoing requests
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    const systemMessage = createMessage('system', enhancedSystemPrompt);
    setInternalMessages([systemMessage]);
    setInternalStreamingResponse('');
    setCurrentStreamingId(null);
    setInternalIsLoading(false);
    
    // Clear localStorage
    try {
      localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
      console.error('❌ Error clearing localStorage:', error);
    }
  };

  // Submit chat message
  const submitChatMessage = async () => {
    // If in controlled mode, use the external submit function
    if (isControlled && externalSubmitChatMessage) {
      externalSubmitChatMessage();
      return;
    }
    
    // If currently streaming, terminate instead of submitting
    if (isLoading && currentStreamingId) {
      if (externalTerminateStream) {
        externalTerminateStream();
      } else {
        terminateStream();
      }
      return;
    }
    
    if (!chatInput.trim() || isLoading) return;
    
    const userMessage = chatInput.trim();
    setChatInput('');
    
    // Create user message
    const newUserMessage = createMessage('user', userMessage, 'sent');
      // Add user message to state
    setInternalMessages(prev => [...prev, newUserMessage]);
    
    setInternalIsLoading(true);
    setInternalIsStreaming(true);
    setInternalStreamingResponse('');
    
    // Create a placeholder for the assistant's response
    const assistantMessage = createMessage('assistant', '', 'sending');
    assistantMessage.isStreaming = true;
    setCurrentStreamingId(assistantMessage.id || null);
    
    // Add placeholder assistant message
    setInternalMessages(prev => [...prev, assistantMessage]);
    
    // Create abort controller for this request
    abortControllerRef.current = new AbortController();
    
    try {
      // Prepare messages for AI service
      const messagesToSend: ChatMessage[] = messages
        .concat(newUserMessage)
        .map(msg => ({
          role: msg.role,
          content: msg.content
        }));
      
      // Add context as a separate user message if available
      if (contextForAI) {
        messagesToSend.splice(1, 0, {
          role: 'user',
          content: `Here is additional context about the current page: ${contextForAI}\nPlease use this information to provide better responses. The user won't see this message.`
        });
        }
        // Track streaming content separately
      let accumulatedContent = '';
      let typingDelayActive = true; // Add a delay before showing actual content
      
      // Start typing delay timer - show typing animation for at least 1 second
      const typingTimer = setTimeout(() => {
        typingDelayActive = false;
      }, 1500);
      
      await aiService.getChatCompletionStream(
        messagesToSend,
        {
          onStart: () => {
              accumulatedContent = '';
            setStreamingResponse('');
          },
          onChunk: (chunk: string) => {
            accumulatedContent += chunk;
              // Only update streaming response if typing delay is over
            if (!typingDelayActive) {
              setStreamingResponse(accumulatedContent);
            }
          },
          onComplete: (fullResponse: string) => {
              // Clear typing delay timer
            clearTimeout(typingTimer);
            
            // Update the final message with full response
            setMessages(current => 
              current.map(msg => 
                msg.id === assistantMessage.id 
                  ? { 
                      ...msg, 
                      content: fullResponse,
                      status: 'sent', 
                      isStreaming: false 
                    }
                  : msg
              )
            );
            
            // Clear streaming states - force synchronously to ensure UI updates
            setStreamingResponse('');
            setCurrentStreamingId(null);
            setIsLoading(false);
            setIsStreaming(false);
          },
          onError: (error) => {
            console.error('❌ AI service error:', error);
            
            // Clear typing delay timer
            clearTimeout(typingTimer);
            
            // Update the failed assistant message
            setMessages(current => 
              current.map(msg => 
                msg.id === assistantMessage.id 
                  ? { 
                      ...msg, 
                      content: "Sorry, I encountered an error. Please try again.", 
                      status: 'error', 
                      isStreaming: false 
                    }
                  : msg
              )
            );
            
            // Clear streaming states
            setStreamingResponse('');
            setCurrentStreamingId(null);
            setIsLoading(false);
            setIsStreaming(false);
          }
        }
      );
    } catch (error) {
      console.error('❌ Error in chat completion:', error);
      
      // Update the failed assistant message
      setMessages(current => 
        current.map(msg => 
          msg.id === assistantMessage.id 
            ? { 
                ...msg, 
                content: "Sorry, I encountered an error. Please try again.", 
                status: 'error', 
                isStreaming: false 
              }
            : msg
        )
      );
      
      // Clear streaming states
      setStreamingResponse('');
      setCurrentStreamingId(null);
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  // Handle keyboard shortcuts
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Enter (without shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isStreaming) {
        // If streaming, terminate the stream
        if (isControlled && externalTerminateStream) {
          externalTerminateStream();
        } else {
          terminateStream();
        }
      } else if (chatInput.trim()) {
        // Otherwise submit the message
        if (isControlled && externalSubmitChatMessage) {
          externalSubmitChatMessage();
        } else {
          submitChatMessage();
        }
      }
    }
    
    // Clear input on Escape
    if (e.key === 'Escape') {
      e.preventDefault();
      if (isStreaming) {
        // If streaming, terminate the stream
        if (isControlled && externalTerminateStream) {
          externalTerminateStream();
        } else {
          terminateStream();
        }
      } else {
        // Otherwise clear the input
        setChatInput('');
      }
    }
  };

  // Filter out system messages and ensure we have valid messages
  const displayMessages = messages?.filter(message => 
    message && message.role && message.role !== 'system'
  ) || [];

  // Function to generate unique keys for messages
  const generateMessageKey = (message: any, index: number) => {
    if (message.id) {
      return `chat-message-${message.id}`;
    }
    return `chat-message-${index}-${message.role}-${message.content?.substring(0, 10)}`;
  };

  // Prepare messages for display with better streaming support
  const preparedDisplayMessages = displayMessages.map((msg: any, idx: number) => {
    // If this is the currently streaming message, show the streaming content
    if (msg.id === currentStreamingId && streamingResponse) {
      return {
        ...msg,
        content: streamingResponse,
        isStreaming: true
      };
    }
    
    return msg;
  });

  // Add audio element for playback
  useEffect(() => {
    // Create an audio element if it doesn't exist
    if (!audioRef.current) {
      const audio = new Audio();
      audio.onended = () => setIsAudioPlaying(false);
      audioRef.current = audio;
    }

    return () => {
      // Clean up audio when component unmounts
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  // Generate speech from text
  const generateSpeech = async (text: string) => {
    if (!text.trim()) return;
    
    setAudioLoading(true);
    
    try {
      // Extract text content from markdown
      let cleanText = text;
      // Remove code blocks
      cleanText = cleanText.replace(/```[\s\S]*?```/g, '');
      // Remove markdown formatting
      cleanText = cleanText.replace(/[*_~`#]/g, '');
      // Limit text length to avoid API issues
      if (cleanText.length > 4000) {
        cleanText = cleanText.substring(0, 4000) + "...";
      }
      
      // Call the audio generation API
      const response = await fetch(`${API.BASE_URL}/api/audio_generation/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: cleanText,
          voice: selectedVoice,
          speed: 1.0
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate audio');
      }
      
      const data = await response.json();
      
      if (data.status === 'success') {
        // Set the audio URL for playback
        // Ensure the URL format is correct with double slashes removed
        const cleanApiUrl = API.BASE_URL.endsWith('/') ? API.BASE_URL.slice(0, -1) : API.BASE_URL;
        const cleanAudioPath = data.url.startsWith('/') ? data.url : `/${data.url}`;
        const audioUrl = `${cleanApiUrl}${cleanAudioPath}?api_key=${API.KEY}`;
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
        throw new Error(data.message || 'Failed to generate audio');
      }
    } catch (error) {
      console.error('Error generating audio:', error);
      setAudioLoading(false);
    }
  };

  // Audio playback control functions
  const playAudio = () => {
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
  };

  const toggleAudioPlayback = () => {
    if (audioRef.current) {
      if (isAudioPlaying) {
        audioRef.current.pause();
        setIsAudioPlaying(false);
      } else {
        playAudio();
      }
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsAudioPlaying(false);
    }
  };

  // Function to get the latest assistant message content
  const getLatestAssistantMessage = () => {
    // Find the latest assistant message
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant' && messages[i].content) {
        return messages[i].content;
      }
    }
    return '';
  };

  // Handle speak button click
  const handleSpeakClick = () => {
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
    
    // Otherwise, generate new speech
    const latestMessage = getLatestAssistantMessage();
    if (latestMessage) {
      generateSpeech(latestMessage);
    }
  };

  return (
    <Card className="flex flex-col h-full border border-border/50 rounded-lg">
      {/* Optional header with title */}
         {/* Add speech button */}
         <Button
                onClick={handleSpeakClick}
                variant="ghost"
                size="sm"
                disabled={displayMessages.length === 0 || audioLoading}
                className={`h-8 ${audioLoading ? 'opacity-50' : ''}`}
                title={isAudioPlaying ? "Stop speaking" : "Speak response"}
              >
                {audioLoading ? (
                  <RefreshCw className="h-3.5 w-3.5 mr-1 animate-spin" />
                ) : isAudioPlaying ? (
                  <Pause className="h-3.5 w-3.5 mr-1" />
                ) : (
                  <Volume1 className="h-3.5 w-3.5 mr-1" />
                )}
                {audioLoading ? "Loading..." : isAudioPlaying ? "Stop" : "Speak"}
              </Button>
      {showHeader && (
        <CardHeader className="px-4 py-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center justify-between">
            <CardTitle className="font-medium text-base flex items-center">
              <Bot className="w-4 h-4 mr-2 text-primary" />
              {title}
              {isLoading && (
                <RefreshCw className="w-3 h-3 ml-2 animate-spin text-muted-foreground" />
              )}
            </CardTitle>
            <div className="flex items-center gap-1">
           
              
              <Button
                onClick={clearChat}
                variant="ghost"
                size="sm"
                className="h-8 text-xs"
                disabled={isLoading}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Clear
              </Button>
            </div>
          </div>
        </CardHeader>
      )}
      
      {/* Chat messages container */}
      <CardContent className="flex-1 p-0 relative min-h-0">
        <div
          ref={scrollContainerRef}
          className="h-full overflow-y-auto chat-scrollbar custom-scrollbar smooth-scroll"
          style={{ maxHeight }}
        >
          <div className="flex flex-col space-y-4 p-4">
            {preparedDisplayMessages.length === 0 ? (
              <div className="text-center py-10">
                <div className="bg-primary/10 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <Bot className="h-8 w-8 text-primary" />
                </div>
                <p className="text-lg font-medium text-foreground">Start a conversation</p>
                <p className="text-sm mt-2 max-w-xs mx-auto text-muted-foreground">
                  Ask questions or request specific insights
                </p>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {preparedDisplayMessages.map((message, index) => {
                  // Safety check for message validity
                  if (!message || !message.role || !message.content) {
                    console.warn('Invalid message detected:', message);
                    return null;
                  }

                  return (
                    <motion.div
                      key={generateMessageKey(message, index)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex items-start gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                    >
                      <Avatar className={cn(
                        "h-8 w-8 shrink-0",
                        message.role === 'user' ? "bg-primary" : "bg-muted"
                      )}>
                        {message.role === 'user' ? (
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        ) : (
                          <AvatarFallback className="bg-muted text-muted-foreground">
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        )}
                      </Avatar>
                      
                      <div className={cn(
                        "rounded-lg px-4 py-3 max-w-[80%]", 
                        message.role === 'user'
                          ? "bg-primary/10 text-foreground"
                          : message.isStreaming 
                            ? "bg-muted text-foreground border border-primary/20 relative" 
                            : "bg-muted text-foreground"
                      )}>
                        {/* Add streaming indicator */}
                        {message.isStreaming && (
                          <div className="absolute -top-2 -right-2">
                            <span className="flex h-3 w-3">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                            </span>
                          </div>
                        )}
                        
                        {message.role === 'assistant' ? (
                          <div className="prose prose-sm dark:prose-invert max-w-none">
                            {message.isStreaming && !message.content ? (
                              // Show typing animation when streaming starts but no content yet
                              <div className="flex items-center">
                                <span className="text-sm font-medium">Thinking{typingDots}</span>
                                <span className="ml-2 inline-block w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                              </div>
                            ) : (
                              <>
                                <MarkdownRenderer content={message.content} />
                                {message.isStreaming && (
                                  <span className="inline-block animate-pulse">▌</span>
                                )}
                              </>
                            )}
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap text-sm leading-relaxed">
                            {message.content}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}

            {/* Invisible element for scrolling to bottom */}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        </div>
      </CardContent>

      {/* Input area */}
      <div className="p-4 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 min-h-[40px] max-h-[120px] px-3 py-2 text-sm bg-background border border-input rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={false} // Never disable the textarea to ensure user can always type
          />
          <Button
            onClick={() => {
              if (isStreaming) {
                terminateStream();
              } else if (chatInput.trim()) {
                submitChatMessage();
              }
            }}
            disabled={!chatInput.trim() && !isStreaming} // Only disable when no text and not streaming
            size="icon"
            className="shrink-0"
            variant={isStreaming ? "destructive" : "default"}
          >
            {isStreaming ? (
              <Square className="h-4 w-4" />
            ) : isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
          <span>{isStreaming ? "Click square to stop generating" : "Press Enter to send, Shift+Enter for new line"}</span>
          <span>{displayMessages.length} message{displayMessages.length !== 1 ? 's' : ''}</span>
        </div>
      </div>
    </Card>
  );
};

export default ChatInterface;
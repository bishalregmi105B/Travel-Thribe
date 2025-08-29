"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle, X, Trash2, Bot, RefreshCw } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { useChatbot } from '@/contexts/ChatbotContext';
import ChatInterface from '../chat/ChatInterface';
import aiService, { ChatMessage } from '@/lib/ai-service';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Tooltip,
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from '@/components/ui/tooltip';

import '../styles/scrollbar.css';

// ChatMessage lai ID ra aru properties haru sanga extend gareko
interface ChatMessageWithId extends ChatMessage {
  id: string;
  timestamp: number;
  status?: 'sending' | 'sent' | 'error';
  isStreaming?: boolean;
}

// Chat error ko laagi interface define gareko
interface ChatError {
  message: string;
  timestamp: number;
  retryable: boolean;
}

// Message ko laagi unique ID generate garne function
const generateMessageId = (): string => {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Naya message create garne function
const createMessage = (
  role: 'system' | 'user' | 'assistant', 
  content: string, 
  status: 'sending' | 'sent' | 'error' = 'sent'
): ChatMessageWithId => ({
  id: generateMessageId(),
  role,
  content,
  timestamp: Date.now(),
  status
});

// Storage utilities haru error handling sanga
const STORAGE_KEY = 'ashlya_chatbot_messages';

// Messages lai localStorage ma save garney function
const saveMessagesToStorage = (messages: ChatMessageWithId[]): boolean => {
  try {
    const messagesToStore = messages.map(msg => ({
      ...msg,
      isStreaming: false // Streaming state persist nagarne
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messagesToStore));
      return true;
  } catch (error) {
    console.error('❌ Error saving messages to localStorage:', error);
    return false;
  }
};

// Messages lai localStorage bata load garney function
const loadMessagesFromStorage = (): ChatMessageWithId[] | null => {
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
    console.error('❌ Error loading messages from localStorage:', error);
    return null;
  }
};

export const AIChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessageWithId[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState('');
  const [currentStreamingId, setCurrentStreamingId] = useState<string | null>(null);
  const [error, setError] = useState<ChatError | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  
  const chatbot = useChatbot();
  const messagesInitialized = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Messages change huda bottom ma scroll garne effect
  useEffect(() => {
    const scrollToBottom = () => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ 
          behavior: 'smooth',
          block: 'end',
          inline: 'nearest' 
        });
      }
    };

    // Slight delay to ensure DOM updates are complete
    const timeoutId = setTimeout(scrollToBottom, 100);
    
    return () => clearTimeout(timeoutId);
  }, [messages, streamingResponse]);

  // Component mount huda messages initialize garne
  useEffect(() => {
    if (!chatbot.systemPrompt || messagesInitialized.current) return;
      const savedMessages = loadMessagesFromStorage();
    let initialMessages: ChatMessageWithId[];
    
    if (savedMessages && savedMessages.length > 0) {
        // System message cha ki chaina ra up-to-date cha ki chaina check garne
      const systemMessageIndex = savedMessages.findIndex(msg => msg.role === 'system');
      
      if (systemMessageIndex >= 0) {
        // Existing system message lai update garne
        savedMessages[systemMessageIndex] = {
          ...savedMessages[systemMessageIndex],
          content: chatbot.systemPrompt
        };
        
        // System message lai suru ma move garne, yadi suru ma chaina bhane
        if (systemMessageIndex > 0) {
          const systemMessage = savedMessages.splice(systemMessageIndex, 1)[0];
          savedMessages.unshift(systemMessage);
        }
        
        initialMessages = savedMessages;
      } else {
        // System message add garne suru ma
        const systemMessage = createMessage('system', chatbot.systemPrompt);
        initialMessages = [systemMessage, ...savedMessages];
      }
    } else {
      // Saved messages chaina bhane initial system message create garne
        const systemMessage = createMessage('system', chatbot.systemPrompt);
      initialMessages = [systemMessage];
    }
    
    // Messages lai timestamp anusar sort garne (system message bahek)
    const systemMessage = initialMessages.find(msg => msg.role === 'system');
    const otherMessages = initialMessages.filter(msg => msg.role !== 'system');
    otherMessages.sort((a, b) => a.timestamp - b.timestamp);
    
    if (systemMessage) {
      initialMessages = [systemMessage, ...otherMessages];
    }
    
    setMessages(initialMessages);
    saveMessagesToStorage(initialMessages);
    messagesInitialized.current = true;
    }, [chatbot.systemPrompt]);

  // Messages change huda auto-save garne
  useEffect(() => {
    if (messagesInitialized.current && messages.length > 0) {
      saveMessagesToStorage(messages);
    }
  }, [messages]);

  // Component unmount huda cleanup garne
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Chatbot lai toggle garne function
  const toggleChatbot = useCallback(() => {
    setIsOpen(prev => !prev);
    setError(null); // Errors lai clear garda opening/closing ma
  }, []);

  // Chat lai clear garne function
  const clearChat = useCallback(() => {
      // Chali raheko requests lai cancel garne
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    const systemMessage = createMessage('system', chatbot.systemPrompt);
    setMessages([systemMessage]);
    setStreamingResponse('');
    setCurrentStreamingId(null);
    setError(null);
    setRetryCount(0);
    setIsLoading(false);
    
    // LocalStorage lai clear garne
    try {
      localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
      console.error('❌ Error clearing localStorage:', error);
    }
  }, [chatbot.systemPrompt]);

  // Message ko status update garne function
  const updateMessageStatus = useCallback((messageId: string, status: 'sending' | 'sent' | 'error') => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, status } : msg
    ));
  }, []);

  // Key press handle garne function (Enter dabaye message send garne)
  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitChatMessage();
    }
  }, []);

  // Streaming response lai terminate garne function
  const terminateStream = useCallback(() => {
    // Fetch request lai cancel garne
    if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    // Streaming message cha bhane tyeslai complete mark garne
    if (currentStreamingId) {
      setMessages(current => 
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
      
      // Streaming states lai reset garne
      setStreamingResponse('');
      setCurrentStreamingId(null);
      setIsLoading(false);
    }
  }, [currentStreamingId, streamingResponse]);

  // Chat message submit garne function
  const submitChatMessage = useCallback(async () => {
    // Ahile streaming cha bhane, terminate garne, submit nagarne
    if (isLoading && currentStreamingId) {
      terminateStream();
      return;
    }
    
    if (!chatInput.trim() || isLoading) return;
    
    const userMessage = chatInput.trim();
    setChatInput('');
    setError(null);
    
    // User message create garne
    const newUserMessage = createMessage('user', userMessage, 'sent');
      // User message lai state ma add garne
    setMessages(prev => [...prev, newUserMessage]);
    
    setIsLoading(true);
    setStreamingResponse('');
    
    // Assistant ko response ko laagi placeholder create garne
    const assistantMessage = createMessage('assistant', '', 'sending');
    assistantMessage.isStreaming = true;
    setCurrentStreamingId(assistantMessage.id);
    
    // Assistant message lai placeholder ko roop ma add garne
    setMessages(prev => [...prev, assistantMessage]);
    
    // Yo request ko laagi abort controller create garne
    abortControllerRef.current = new AbortController();
    
    try {
      // AI service ko laagi messages prepare garne (streaming placeholder bahek)
      const messagesToSend: ChatMessage[] = messages
        .concat(newUserMessage)
        .map(msg => ({
          role: msg.role,
          content: msg.content
        }));
        
        // Streaming content lai separate track garne
      let accumulatedContent = '';
      let typingDelayActive = true; // Actual content dekhaunu bhanda pahila delay add garne
      
      // Typing delay timer start garne - typing animation kam se kam 1 second dekhaaune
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
            
            // Typing delay sakyo bhane matra streaming response update garne
            if (!typingDelayActive) {
              setStreamingResponse(accumulatedContent);
            }
          },
          onComplete: (fullResponse: string) => {
              // Typing delay timer lai clear garne
            clearTimeout(typingTimer);
            
            // Final message lai full response sanga update garne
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
            
            // Streaming states lai clear garne
            // setStreamingResponse('');
            setCurrentStreamingId(null);
            setIsLoading(false);
            setRetryCount(0);
          },
          onError: (error) => {
            console.error('❌ AI service error:', error);
            
            // Typing delay timer lai clear garne
            clearTimeout(typingTimer);
            
            // Failed assistant message lai update garne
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
            
            setError({
              message: 'Failed to get AI response. Please try again.',
              timestamp: Date.now(),
              retryable: true
            });
            
            // Streaming states lai clear garne
            setStreamingResponse('');
            setCurrentStreamingId(null);
            setIsLoading(false);
            setRetryCount(prev => prev + 1);
          },
          systemPrompt: chatbot.systemPrompt
        }
      );
    } catch (error) {
      console.error('❌ Error in chat completion:', error);
      
      // Failed assistant message lai update garne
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
      
      setError({
        message: 'An unexpected error occurred. Please try again.',
        timestamp: Date.now(),
        retryable: true
      });
      
      // Streaming states lai clear garne
      setStreamingResponse('');
      setCurrentStreamingId(null);
      setIsLoading(false);
    }
  }, [chatInput, isLoading, messages, currentStreamingId, terminateStream]);

  // Last message lai retry garne function
  const retryLastMessage = useCallback(() => {
    if (!error || !error.retryable) return;
    
    // Last user message lai khojne ra retry garne
    const lastUserMessage = messages.filter(msg => msg.role === 'user').pop();
    if (lastUserMessage) {
      setChatInput(lastUserMessage.content);
      setError(null);
    }
  }, [error, messages]);

  // Messages lai display ko laagi prepare garne
  const displayMessages = messages
    .filter(msg => msg.role !== 'system')
    .map(msg => {
      // Ahile streaming bhairakheko message ho bhane, streaming content dekhaaune
      if (msg.id === currentStreamingId && streamingResponse) {
        return {
          role: msg.role,
          content: streamingResponse,
          status: msg.status,
          isStreaming: true
        };
      }
      
      // Natra, regular content dekhaaune
      return {
        role: msg.role,
        content: msg.content,
        status: msg.status,
        isStreaming: msg.isStreaming || false
      };
    });

  return (
    <TooltipProvider>
      {/* Chatbot toggle button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={toggleChatbot}
            className="fixed bottom-4 right-4 p-3 shadow-lg hover:shadow-xl z-50 rounded-full h-14 w-14 transition-all duration-200"
            size="icon"
            aria-label="Toggle AI Assistant"
          >
            {isLoading ? (
              <RefreshCw className="h-6 w-6 animate-spin" />
            ) : (
              <MessageCircle className="h-6 w-6" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>AI Assistant</p>
        </TooltipContent>
      </Tooltip>

      {/* Chatbot dialog */}
      <AnimatePresence>
        {isOpen && (
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent 
              className="sm:max-w-md max-h-[80vh] sm:h-[550px] p-0 gap-0 flex flex-col rounded-xl shadow-xl border border-border/50 overflow-hidden"
              onInteractOutside={(e) => e.preventDefault()}
            >
              <DialogHeader className="px-4 py-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="flex items-center justify-between">
                  <DialogTitle className="font-medium text-base flex items-center">
                    <Bot className="w-4 h-4 mr-2 text-primary" />
                    AI Assistant
                    {isLoading && (
                      <RefreshCw className="w-3 h-3 ml-2 animate-spin text-muted-foreground" />
                    )}
                  </DialogTitle>
                  <div className="flex items-center gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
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
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Clear chat history</p>
                      </TooltipContent>
                    </Tooltip>
                    <Button
                      onClick={toggleChatbot}
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </DialogHeader>
              
              {/* Error display */}
              {error && (
                <div className="px-4 py-2 bg-destructive/10 border-b border-destructive/20">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-destructive">{error.message}</p>
                    {error.retryable && (
                      <Button
                        onClick={retryLastMessage}
                        variant="outline"
                        size="sm"
                        className="h-6 text-xs"
                      >
                        Retry
                      </Button>
                    )}
                  </div>
                </div>
              )}
              
              <div className="flex-1 overflow-hidden">
                <div className="h-full custom-scrollbar">
                  <ChatInterface
                    messages={displayMessages}
                    chatInput={chatInput}
                    setChatInput={setChatInput}
                    submitChatMessage={submitChatMessage}
                    isLoading={isLoading}
                    isStreaming={!!currentStreamingId}
                    terminateStream={terminateStream}
                     streamingResponse={streamingResponse}
                  />
                  <div ref={messagesEndRef} />
                </div>
              </div>

           
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </TooltipProvider>
  );
};

export default AIChatbot;
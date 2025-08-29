"use client";

import { useState, useCallback, useEffect } from 'react';
import { ChatMessage } from '@/lib/ai-service';

// AI service bata MessageRole type
type MessageRole = 'system' | 'user' | 'assistant';

/**
 * AI chat manage garne hook
 * - Chat history handle garne
 * - User ra assistant messages thapne
 * - Chat input state manage garne
 */
export const useAIChat = (systemPrompt: string, contentId?: string) => {
  // LocalStorage ko lagi unique key banauney
  const storageKey = contentId ? `chat_history_${contentId}` : 'chat_history_global';
  
  // Chat messages initialize garne - saved history athawa system prompt bata
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    // LocalStorage bata saved messages load garne try
    if (typeof window !== 'undefined') {
      const savedMessages = localStorage.getItem(storageKey);
      if (savedMessages) {
        try {
          const parsedMessages = JSON.parse(savedMessages);
          // Type check ra verify garne
          const typedMessages: ChatMessage[] = parsedMessages.map((msg: any) => ({
            role: msg.role as MessageRole,
            content: msg.content
          }));
          
          // System prompt update garne if needed
          if (typedMessages.length > 0 && typedMessages[0].role === 'system') {
            typedMessages[0].content = systemPrompt;
          } else {
            // System message thapne if chaina bhane
            typedMessages.unshift({ role: 'system' as MessageRole, content: systemPrompt });
          }
          return typedMessages;
        } catch (e) {
          console.error('Chat history load garda error:', e);
        }
      }
    }
    // Default case ma system prompt matra rakhne
    return [{ role: 'system' as MessageRole, content: systemPrompt }];
  });
  
  const [chatInput, setChatInput] = useState('');
  
  // Messages change bhaye localStorage ma save garne
  useEffect(() => {
    if (typeof window !== 'undefined' && chatMessages.length > 0) {
      localStorage.setItem(storageKey, JSON.stringify(chatMessages));
    }
  }, [chatMessages, storageKey]);
  
  // User message thapne function
  const addUserMessage = useCallback((content: string) => {
    setChatMessages(prev => [
      ...prev,
      { role: 'user', content }
    ]);
  }, []);
  
  // Assistant message thapne function
  const addAssistantMessage = useCallback((content: string) => {
    setChatMessages(prev => [
      ...prev,
      { role: 'assistant', content }
    ]);
  }, []);
  
  // Chat submit handle garne
  const handleChatSubmit = useCallback(() => {
    if (!chatInput.trim()) return;
    
    // User message thapne
    addUserMessage(chatInput);
    
    // Input field khali garne
    setChatInput('');
    
    // User message return garne
    return chatInput.trim();
  }, [chatInput, addUserMessage]);
  
  // Chat reset garne function
  const resetChat = useCallback(() => {
    const initialMessages: ChatMessage[] = [{ role: 'system' as MessageRole, content: systemPrompt }];
    setChatMessages(initialMessages);
    // Reset garda localStorage ni clear garne
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, JSON.stringify(initialMessages));
    }
    setChatInput('');
  }, [systemPrompt, storageKey]);
  
  // System prompt update garne function
  const updateSystemPrompt = useCallback((newSystemPrompt: string) => {
    setChatMessages(prev => {
      const filtered = prev.filter(msg => msg.role !== 'system');
      return [
        { role: 'system', content: newSystemPrompt },
        ...filtered
      ];
    });
  }, []);
  
  return {
    chatMessages,
    chatInput,
    setChatInput,
    addUserMessage,
    addAssistantMessage,
    handleChatSubmit,
    resetChat,
    updateSystemPrompt
  };
};

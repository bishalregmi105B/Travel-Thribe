'use client';

// AI context ko lagi React hooks haru import gareko
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import aiService, { ChatSession, StoredChatMessage, ChatAnalytics } from '@/lib/ai-service';

// AI context ma available hune types haru define gareko
interface AIContextType {
  isAIEnabled: boolean;
  toggleAI: () => void;
  selectedText: string;
  setSelectedText: (text: string) => void;
  
  // Chat Session Management
  currentSession: ChatSession | null;
  setCurrentSession: (session: ChatSession | null) => void;
  userSessions: ChatSession[];
  refreshUserSessions: (userId: string) => Promise<void>;
  createNewSession: (userId: string, options?: {
    session_title?: string;
    topic_id?: number;
    content_type?: string;
    content_id?: string;
    content_context?: any;
    system_prompt?: string;
  }) => Promise<ChatSession | null>;
  
  // Current session messages
  sessionMessages: StoredChatMessage[];
  refreshSessionMessages: (sessionId: string, userId: string) => Promise<void>;
  
  // Chat Analytics
  userAnalytics: ChatAnalytics | null;
  refreshAnalytics: (userId: string) => Promise<void>;
  
  // Loading states
  isLoadingSessions: boolean;
  isLoadingMessages: boolean;
  isLoadingAnalytics: boolean;
}

// Default context values set gareko
const defaultContext: AIContextType = {
  isAIEnabled: true,
  toggleAI: () => {},
  selectedText: '',
  setSelectedText: () => {},
  
  // Chat Session Management
  currentSession: null,
  setCurrentSession: () => {},
  userSessions: [],
  refreshUserSessions: async () => {},
  createNewSession: async () => null,
  
  // Current session messages
  sessionMessages: [],
  refreshSessionMessages: async () => {},
  
  // Chat Analytics
  userAnalytics: null,
  refreshAnalytics: async () => {},
  
  // Loading states
  isLoadingSessions: false,
  isLoadingMessages: false,
  isLoadingAnalytics: false,
};

// AI context create gareko
const AIContext = createContext<AIContextType>(defaultContext);

// AI context use garna sajilo hook banako
export const useAI = () => useContext(AIContext);

// Provider ko props type define gareko
interface AIProviderProps {
  children: ReactNode;
}

// AI provider component banako
export const AIProvider = ({ children }: AIProviderProps) => {
  // State variables haru define gareko
  const [isAIEnabled, setIsAIEnabled] = useState<boolean>(true);
  const [selectedText, setSelectedText] = useState<string>('');
  
  // Chat Session Management states
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [userSessions, setUserSessions] = useState<ChatSession[]>([]);
  const [sessionMessages, setSessionMessages] = useState<StoredChatMessage[]>([]);
  const [userAnalytics, setUserAnalytics] = useState<ChatAnalytics | null>(null);
  
  // Loading states
  const [isLoadingSessions, setIsLoadingSessions] = useState<boolean>(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState<boolean>(false);

  // AI toggle garne function banako
  const toggleAI = () => {
    setIsAIEnabled((prev) => !prev);
  };

  // Refresh user sessions
  const refreshUserSessions = async (userId: string) => {
    setIsLoadingSessions(true);
    try {
      const sessions = await aiService.getUserSessions(userId);
      setUserSessions(sessions);
    } catch (error) {
      console.error('Failed to refresh user sessions:', error);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  // Create new session
  const createNewSession = async (userId: string, options?: {
    session_title?: string;
    topic_id?: number;
    content_type?: string;
    content_id?: string;
    content_context?: any;
    system_prompt?: string;
  }): Promise<ChatSession | null> => {
    try {
      const session = await aiService.createChatSession({
        user_id: userId,
        ...options
      });
      
      if (session) {
        // Add to user sessions
        setUserSessions(prev => [session, ...prev]);
        // Set as current session
        setCurrentSession(session);
      }
      
      return session;
    } catch (error) {
      console.error('Failed to create new session:', error);
      return null;
    }
  };

  // Refresh session messages
  const refreshSessionMessages = async (sessionId: string, userId: string) => {
    setIsLoadingMessages(true);
    try {
      const messages = await aiService.getSessionMessages(sessionId, userId);
      setSessionMessages(messages);
    } catch (error) {
      console.error('Failed to refresh session messages:', error);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  // Refresh analytics
  const refreshAnalytics = async (userId: string) => {
    setIsLoadingAnalytics(true);
    try {
      const analytics = await aiService.getChatAnalytics(userId);
      setUserAnalytics(analytics);
    } catch (error) {
      console.error('Failed to refresh analytics:', error);
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  // Provider ma values haru pass gareko
  return (
    <AIContext.Provider
      value={{
        isAIEnabled,
        toggleAI,
        selectedText,
        setSelectedText,
        
        // Chat Session Management
        currentSession,
        setCurrentSession,
        userSessions,
        refreshUserSessions,
        createNewSession,
        
        // Current session messages
        sessionMessages,
        refreshSessionMessages,
        
        // Chat Analytics
        userAnalytics,
        refreshAnalytics,
        
        // Loading states
        isLoadingSessions,
        isLoadingMessages,
        isLoadingAnalytics,
      }}
    >
      {children}
    </AIContext.Provider>
  );
};

export default AIContext;

"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaArrowUp, FaPlus, FaHistory, FaRobot, FaUser, 
  FaVolumeUp, FaImage, FaPaperPlane, FaClock,
  FaExpand, FaCompress, FaBookmark, FaCopy
} from 'react-icons/fa';
import { HiOutlineSparkles } from 'react-icons/hi';
import MarkdownRenderer from '@/components/ai/markdown/MarkdownRenderer';
import { 
  createFollowUpMessage, 
  getConversationContext,
  type ChatMessage,
  type ChatSession 
} from '@/services/chatService';

interface FollowUpChatProps {
  session: ChatSession | null;
  messages: ChatMessage[];
  onSendFollowUp: (message: string, parentMessageId?: number) => Promise<void>;
  onNewQuestion: () => void;
  isLoading: boolean;
  currentUserId: number;
}

interface FollowUpSuggestion {
  text: string;
  icon: React.ReactNode;
  type: 'clarify' | 'expand' | 'example' | 'related';
}

const FollowUpChat: React.FC<FollowUpChatProps> = ({
  session,
  messages,
  onSendFollowUp,
  onNewQuestion,
  isLoading,
  currentUserId
}) => {
  const [followUpText, setFollowUpText] = useState('');
  const [selectedParentId, setSelectedParentId] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hoveredMessageId, setHoveredMessageId] = useState<number | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [followUpText]);

  // Generate follow-up suggestions based on the last AI response
  const generateFollowUpSuggestions = (): FollowUpSuggestion[] => {
    const lastAiMessage = messages
      .filter(m => m.message_type === 'assistant')
      .slice(-1)[0];

    if (!lastAiMessage) return [];

    const suggestions: FollowUpSuggestion[] = [
      {
        text: "Can you explain this in simpler terms?",
        icon: <HiOutlineSparkles className="text-yellow-500" />,
        type: 'clarify'
      },
      {
        text: "Can you give me a practical example?",
        icon: <FaImage className="text-green-500" />,
        type: 'example'
      },
      {
        text: "Tell me more about this topic",
        icon: <FaExpand className="text-blue-500" />,
        type: 'expand'
      },
      {
        text: "What are the key takeaways?",
        icon: <FaBookmark className="text-purple-500" />,
        type: 'related'
      }
    ];

    return suggestions;
  };

  const handleSendFollowUp = async () => {
    if (!followUpText.trim() || isLoading) return;

    try {
      await onSendFollowUp(followUpText.trim(), selectedParentId || undefined);
      setFollowUpText('');
      setSelectedParentId(null);
    } catch (error) {
      console.error('Error sending follow-up:', error);
    }
  };

  const handleSuggestionClick = (suggestion: FollowUpSuggestion) => {
    setFollowUpText(suggestion.text);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleCopyMessage = async (message: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedMessageId(message.id!);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      console.error('Failed to copy message:', error);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const followUpSuggestions = generateFollowUpSuggestions();

  if (!session) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
        <div className="text-center">
          <FaHistory className="mx-auto text-4xl mb-4" />
          <p className="text-lg mb-2">No conversation selected</p>
          <p className="text-sm">Start a new chat or select a conversation from history</p>
          <button
            onClick={onNewQuestion}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Start New Chat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${isExpanded ? 'fixed inset-0 z-50 bg-white dark:bg-gray-900' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="flex items-center">
          <div className="flex items-center space-x-2">
            <FaHistory className="text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
              {session.session_title}
            </h2>
            <span className={`px-2 py-1 text-xs rounded-full ${
              session.session_type === 'multivoice' 
                ? 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-300'
                : session.session_type === 'pdf'
                ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-300'
                : 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300'
            }`}>
              {session.session_type}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            title={isExpanded ? "Minimize" : "Expand"}
          >
            {isExpanded ? <FaCompress /> : <FaExpand />}
          </button>
          <button
            onClick={onNewQuestion}
            className="p-2 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            title="New Chat"
          >
            <FaPlus />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.filter(m => m.message_type !== 'system').map((message, index) => (
            <motion.div
              key={message.id || index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className={`flex ${message.message_type === 'user' ? 'justify-end' : 'justify-start'}`}
              onMouseEnter={() => setHoveredMessageId(message.id!)}
              onMouseLeave={() => setHoveredMessageId(null)}
            >
              <div className={`max-w-[80%] ${message.message_type === 'user' ? 'order-2' : 'order-1'}`}>
                <div className={`flex items-start space-x-2 ${message.message_type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  {/* Avatar */}
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    message.message_type === 'user' 
                      ? 'bg-indigo-600' 
                      : 'bg-green-600'
                  }`}>
                    {message.message_type === 'user' ? (
                      <FaUser className="text-white text-sm" />
                    ) : (
                      <FaRobot className="text-white text-sm" />
                    )}
                  </div>

                  {/* Message Content */}
                  <div className={`relative flex-1 rounded-lg p-3 ${
                    message.message_type === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                  }`}>
                    {message.message_type === 'assistant' ? (
                      <MarkdownRenderer content={message.content} />
                    ) : (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}

                    {/* Message metadata */}
                    <div className="flex items-center justify-between mt-2 text-xs opacity-70">
                      <span className="flex items-center">
                        <FaClock className="mr-1" />
                        {message.created_at && formatTimestamp(message.created_at)}
                      </span>
                      
                      {/* Action buttons */}
                      <div className={`flex items-center space-x-1 ${
                        hoveredMessageId === message.id ? 'opacity-100' : 'opacity-0'
                      } transition-opacity`}>
                        {message.audio_url && (
                          <button
                            className="p-1 hover:bg-white/20 rounded"
                            title="Play Audio"
                            onClick={() => window.open(message.audio_url, '_blank')}
                          >
                            <FaVolumeUp />
                          </button>
                        )}
                        <button
                          className="p-1 hover:bg-white/20 rounded"
                          title="Copy Message"
                          onClick={() => handleCopyMessage(message)}
                        >
                          {copiedMessageId === message.id ? <FaBookmark className="text-green-400" /> : <FaCopy />}
                        </button>
                        {message.message_type === 'assistant' && (
                          <button
                            className="p-1 hover:bg-white/20 rounded"
                            title="Follow up on this"
                            onClick={() => setSelectedParentId(message.id!)}
                          >
                            <FaArrowUp />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Parent message indicator */}
                    {message.parent_message_id && (
                      <div className="mt-2 text-xs opacity-60">
                        <span>↳ Follow-up to previous message</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {/* Loading indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="flex items-start space-x-2">
              <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                <FaRobot className="text-white text-sm" />
              </div>
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Follow-up Suggestions */}
      {followUpSuggestions.length > 0 && !isLoading && (
        <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center mb-2">
            <HiOutlineSparkles className="text-indigo-600 dark:text-indigo-400 mr-2" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Quick follow-ups:
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {followUpSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="flex items-center px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 
                         text-gray-700 dark:text-gray-300 rounded-full
                         hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                {suggestion.icon}
                <span className="ml-1">{suggestion.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        {selectedParentId && (
          <div className="mb-2 p-2 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg text-sm">
            <span className="text-blue-800 dark:text-blue-300">
              Following up on message #{selectedParentId}
            </span>
            <button
              onClick={() => setSelectedParentId(null)}
              className="ml-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            >
              ✕
            </button>
          </div>
        )}
        
        <div className="flex items-end space-x-2">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={followUpText}
              onChange={(e) => setFollowUpText(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendFollowUp();
                }
              }}
              placeholder="Ask a follow-up question or start a new topic..."
              className="w-full p-3 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg 
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                       focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 focus:border-transparent
                       resize-none min-h-[44px] max-h-32"
              rows={1}
              disabled={isLoading}
            />
          </div>
          <button
            onClick={handleSendFollowUp}
            disabled={!followUpText.trim() || isLoading}
            className={`p-3 rounded-lg transition-colors ${
              followUpText.trim() && !isLoading
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                : 'bg-gray-200 dark:bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FollowUpChat;
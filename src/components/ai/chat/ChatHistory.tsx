"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaHistory, FaSearch, FaTrash, FaEdit, FaPlay, FaClock, 
  FaComments, FaVolumeUp, FaUser, FaRobot, FaEllipsisV,
  FaPlus, FaTimes, FaCheck, FaDownload, FaFilter
} from 'react-icons/fa';
import { 
  getUserChatSessions, 
  getSessionMessages, 
  deleteChatSession, 
  updateChatSession,
  searchChatHistory,
  exportSessionAsMarkdown,
  type ChatSession, 
  type ChatMessage,
  type SearchResult 
} from '@/services/chatService';

interface ChatHistoryProps {
  userId: number;
  onSessionSelect: (session: ChatSession, messages: ChatMessage[]) => void;
  onNewSession: () => void;
  isVisible: boolean;
  onClose: () => void;
}

interface SessionMenuState {
  sessionId: number | null;
  isOpen: boolean;
}

const ChatHistory: React.FC<ChatHistoryProps> = ({
  userId,
  onSessionSelect,
  onNewSession,
  isVisible,
  onClose
}) => {
  // State management
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [editingSession, setEditingSession] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [sessionMenu, setSessionMenu] = useState<SessionMenuState>({ sessionId: null, isOpen: false });
  const [filter, setFilter] = useState<'all' | 'text' | 'multivoice' | 'pdf'>('all');
  const [error, setError] = useState<string | null>(null);

  // Load sessions on component mount and when userId changes
  useEffect(() => {
    if (userId && isVisible) {
      loadSessions();
    }
  }, [userId, isVisible]);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        performSearch();
      } else {
        setSearchResults([]);
        setIsSearching(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadSessions = async () => {
    try {
      setLoading(true);
      setError(null);
      const userSessions = await getUserChatSessions(userId, 20, 0);
      setSessions(userSessions || []);
    } catch (error) {
      console.error('Error loading sessions:', error);
      setError('Failed to load chat history');
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async () => {
    try {
      setIsSearching(true);
      const results = await searchChatHistory(userId, searchQuery);
      setSearchResults(results || []);
    } catch (error) {
      console.error('Error searching chat history:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSessionClick = async (session: ChatSession) => {
    try {
      setLoading(true);
      const messages = await getSessionMessages(session.id!, userId);
      onSessionSelect(session, messages || []);
      onClose();
    } catch (error) {
      console.error('Error loading session messages:', error);
      setError('Failed to load conversation');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSession = async (sessionId: number) => {
    if (!confirm('Are you sure you want to delete this conversation?')) {
      return;
    }

    try {
      await deleteChatSession(sessionId, userId);
      setSessions(sessions.filter(s => s.id !== sessionId));
      setSessionMenu({ sessionId: null, isOpen: false });
    } catch (error) {
      console.error('Error deleting session:', error);
      setError('Failed to delete conversation');
    }
  };

  const handleEditSession = (session: ChatSession) => {
    setEditingSession(session.id!);
    setEditTitle(session.session_title);
    setSessionMenu({ sessionId: null, isOpen: false });
  };

  const saveSessionTitle = async () => {
    if (!editingSession || !editTitle.trim()) return;

    try {
      await updateChatSession(editingSession, userId, { 
        session_title: editTitle.trim() 
      });
      setSessions(sessions.map(s => 
        s.id === editingSession 
          ? { ...s, session_title: editTitle.trim() }
          : s
      ));
      setEditingSession(null);
      setEditTitle('');
    } catch (error) {
      console.error('Error updating session title:', error);
      setError('Failed to update conversation title');
    }
  };

  const cancelEdit = () => {
    setEditingSession(null);
    setEditTitle('');
  };

  const handleExportSession = async (session: ChatSession) => {
    try {
      const messages = await getSessionMessages(session.id!, userId);
      const markdown = exportSessionAsMarkdown(session, messages || []);
      
      const blob = new Blob([markdown], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-${session.session_title.replace(/[^a-z0-9]/gi, '_')}.md`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting session:', error);
      setError('Failed to export conversation');
    }
  };

  const filteredSessions = sessions.filter(session => 
    filter === 'all' || session.session_type === filter
  );

  const getSessionIcon = (type: string) => {
    switch (type) {
      case 'multivoice': return <FaVolumeUp className="text-purple-500" />;
      case 'pdf': return <FaComments className="text-red-500" />;
      default: return <FaComments className="text-blue-500" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString();
  };

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -300 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 md:inset-y-0 md:left-0 z-50 w-full md:w-96 bg-white dark:bg-gray-800 shadow-2xl border-r border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col rounded-none md:rounded-r-xl"
    >
    
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="flex items-center">
          <FaHistory className="text-indigo-600 dark:text-indigo-400 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Chat History
          </h2>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={onNewSession}
            className="p-2 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            title="New Chat"
          >
            <FaPlus />
          </button>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            title="Close"
          >
            <FaTimes />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mt-4 p-4 border-b border-gray-200 dark:border-gray-700 flex flex-row items-center gap-3 relative">
        <div className="relative w-full">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                     focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 focus:border-transparent"
          />
        </div>
        {/* Simple close button (always visible) */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-2 m-4 right-2 p-2 rounded-full text-gray-600 hover:text-red-600 dark:text-gray-300 dark:hover:text-red-400"
        >
          <FaTimes />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-1 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto no-scrollbar">
        {[
          { key: 'all', label: 'All', icon: FaComments },
          { key: 'text', label: 'Text', icon: FaUser },
          { key: 'multivoice', label: 'Podcast', icon: FaVolumeUp },
          { key: 'pdf', label: 'PDF', icon: FaComments }
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setFilter(key as any)}
            className={`flex-1 flex items-center justify-center py-1 px-2 text-xs rounded transition-colors ${
              filter === key
                ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <Icon className="mr-1" />
            {label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/30 border-b border-red-200 dark:border-red-800">
            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
          </div>
        )}

        {/* Search Results */}
        {searchQuery && searchResults.length > 0 && (
          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Search Results ({searchResults.length})
            </h3>
            <div className="space-y-2">
              {searchResults.map((result) => (
                <div
                  key={`${result.session_id}-${result.message_id}`}
                  className="p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer
                           hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  onClick={() => {
                    const session = sessions.find(s => s.id === result.session_id);
                    if (session) handleSessionClick(session);
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center">
                      {result.message_type === 'user' ? (
                        <FaUser className="text-blue-500 mr-2 mt-1" />
                      ) : (
                        <FaRobot className="text-green-500 mr-2 mt-1" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {result.session_title}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          {result.content_snippet}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search State */}
        {searchQuery && searchResults.length === 0 && !isSearching && (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">No results found</p>
          </div>
        )}

        {/* Sessions List */}
        {!searchQuery && (
          <div className="p-2 md:p-3 lg:p-4">
            {filteredSessions.length === 0 && !loading && (
              <div className="text-center py-8">
                <FaComments className="mx-auto text-4xl text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-gray-500 dark:text-gray-400">No conversations yet</p>
                <button
                  onClick={onNewSession}
                  className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Start Your First Chat
                </button>
              </div>
            )}

            <div className="space-y-2">
              {filteredSessions.map((session) => (
                <div
                  key={session.id}
                  className="relative p-3 border border-gray-200 dark:border-gray-600 rounded-lg group
                           hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                  onClick={() => handleSessionClick(session)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start flex-1 min-w-0">
                      <div className="mr-3 mt-1">
                        {getSessionIcon(session.session_type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        {editingSession === session.id ? (
                          <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="flex-1 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded
                                       bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                              autoFocus
                              onKeyPress={(e) => e.key === 'Enter' && saveSessionTitle()}
                            />
                            <button
                              onClick={saveSessionTitle}
                              className="p-1 text-green-600 hover:text-green-700"
                            >
                              <FaCheck />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="p-1 text-red-600 hover:text-red-700"
                            >
                              <FaTimes />
                            </button>
                          </div>
                        ) : (
                          <>
                            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                              {session.session_title}
                            </h3>
                            {session.last_message && (
                              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 truncate">
                                {session.last_message}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center text-xs text-gray-500 dark:text-gray-500 mt-2 gap-x-2">
                              <span className="inline-flex items-center bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                                <FaClock className="mr-1" />
                                {formatDate(session.created_at!)}
                              </span>
                              <span className="inline-flex items-center bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                                {session.message_count || 0} messages
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="relative opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSessionMenu({
                            sessionId: session.id!,
                            isOpen: sessionMenu.sessionId === session.id ? !sessionMenu.isOpen : true
                          });
                        }}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <FaEllipsisV />
                      </button>

                      <AnimatePresence>
                        {sessionMenu.isOpen && sessionMenu.sessionId === session.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="absolute right-0 top-8 w-52 bg-white dark:bg-gray-800 rounded-xl shadow-xl 
                                     border border-gray-200 dark:border-gray-600 z-10"
                          >
                            <div className="py-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditSession(session);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 
                                         hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                              >
                                <FaEdit className="mr-2" />
                                Rename
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleExportSession(session);
                                  setSessionMenu({ sessionId: null, isOpen: false });
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 
                                         hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                              >
                                <FaDownload className="mr-2" />
                                Export
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteSession(session.id!);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 
                                         hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                              >
                                <FaTrash className="mr-2" />
                                Delete
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ChatHistory;
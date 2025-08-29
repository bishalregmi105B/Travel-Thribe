"use client";

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MessageCircle, BookOpen, X, Info } from 'lucide-react';

// Import shadcn/ui components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { SuggestionAction } from '../types/AIAssistantTypes';

interface AutoSuggestionBubbleProps {
  position: {
    x: number;
    y: number;
  };
  selectedText: string;
  isVisible: boolean;
  onAction: (actionType: string) => void;
  // Custom suggestion actions that can be passed from adapters
  customActions?: SuggestionAction[];
}

const SimpleAutoSuggestionBubble: React.FC<AutoSuggestionBubbleProps> = ({
  position,
  selectedText,
  isVisible,
  onAction,
  customActions = []
}) => {
  if (!position || !isVisible || !selectedText) return null;
  
  // Handler with visual feedback
  const handleAction = (actionType: string) => {
    // Provide actionType and the selected text to the parent component
    console.log('SimpleAutoSuggestionBubble: Handling action:', actionType);
    try {
      onAction(actionType);
    } catch (error) {
      console.error('Error handling action:', error);
    }
  };

  // Log when bubble becomes visible for debugging
  useEffect(() => {
    if (isVisible && position) {
      }
  }, [isVisible, position]);
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 5 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 5 }}
          transition={{ duration: 0.2 }}
          style={{
            position: 'absolute',
            left: `${position.x}px`,
            top: `${position.y}px`,
            zIndex: 9999,
            transformOrigin: 'top center',
            filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))',
            pointerEvents: 'auto'
          }}
        >
          <Card className="w-72 sm:w-80 shadow-2xl border border-gray-200/50 dark:border-gray-700/50 ai-suggestion-bubble rounded-2xl bg-white dark:bg-gray-800">
            <CardHeader className="py-3 px-4 flex flex-row items-center justify-between space-y-0 bg-gradient-to-r from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-t-2xl">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Ask about this selection
              </CardTitle>
              <Button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleAction('close');
                }}
                variant="ghost"
                size="icon"
                className="h-6 w-6 hover:bg-emerald-200 dark:hover:bg-emerald-800/30 transition-all duration-200 cursor-pointer rounded-lg"
                aria-label="Close suggestion bubble"
              >
                <X className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                <span className="sr-only">Close</span>
              </Button>
            </CardHeader>
            
            <CardContent className="py-3 px-2 space-y-1">
              {customActions && customActions.length > 0 ? (
                // Use custom actions from adapter if provided
                customActions.map((action) => (
                  <Button
                    key={action.id}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAction(action.action);
                    }}
                    variant="ghost"
                    className="w-full justify-start text-left h-10 px-3 font-normal hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all duration-200 cursor-pointer rounded-lg"
                    size="sm"
                  >
                    {action.icon && (
                      <span className="mr-2 text-emerald-600 dark:text-emerald-400">{action.icon}</span>
                    )}
                    <span className="text-sm text-gray-700 dark:text-gray-200">{action.label}</span>
                  </Button>
                ))
              ) : (
                // Default actions if no custom actions are provided
                <>
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAction('explain');
                    }}
                    variant="ghost"
                    className="w-full justify-start text-left h-10 px-3 font-normal hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all duration-200 cursor-pointer rounded-lg"
                    size="sm"
                  >
                    <Info className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mr-2" />
                    <span className="text-sm text-gray-700 dark:text-gray-200">Explain this selection</span>
                  </Button>
                  
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAction('summarize');
                    }}
                    variant="ghost"
                    className="w-full justify-start text-left h-10 px-3 font-normal hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all duration-200 cursor-pointer rounded-lg"
                    size="sm"
                  >
                    <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mr-2" />
                    <span className="text-sm text-gray-700 dark:text-gray-200">Summarize this</span>
                  </Button>
                  
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAction('chat');
                    }}
                    variant="ghost"
                    className="w-full justify-start text-left h-10 px-3 font-normal hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all duration-200 cursor-pointer rounded-lg"
                    size="sm"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mr-2" />
                    <span className="text-sm text-gray-700 dark:text-gray-200">Chat about this</span>
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SimpleAutoSuggestionBubble;

"use client";

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BookOpen, Lightbulb, Brain, ZoomIn, Star, Info, MessageCircle } from 'lucide-react';

// shadcn/ui components haru import gareko
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { ToolbarAction } from '../types/AIAssistantTypes';

interface FloatingSelectionToolbarProps {
  position: {
    x: number;
    y: number;
    height: number;
    width: number;
  } | null;
  handleSelectionAction: (actionType: string) => void;
  isToolbarVisible: boolean;
  // Adapters bata pass garna sakine custom toolbar actions
  customActions?: ToolbarAction[];
}

const FloatingSelectionToolbar: React.FC<FloatingSelectionToolbarProps> = ({
  position,
  handleSelectionAction,
  isToolbarVisible,
  customActions = []
}) => {
  if (!position || !isToolbarVisible) return null;
  
  // Smooth transition ko saath handler
  const handleAction = (actionType: string) => {
    // Action type ko saath parent handler lai call garne
    console.log('FloatingSelectionToolbar: Handling action:', actionType);
    try {
      handleSelectionAction(actionType);
    } catch (error) {
      console.error('Error handling selection action:', error);
    }
  };

  // Debugging ko laagi toolbar visible huda log garne
  useEffect(() => {
    if (isToolbarVisible && position) {
      }
  }, [isToolbarVisible, position]);

  // Toolbar ko laagi positioning calculate garne - screen ko edges bata tharai distance rakhera visibility improve garne
  const toolbarHeight = 56; // Better touch target ko laagi height badhaaeko
  const toolbarPosition = {
    x: Math.min(Math.max(position.x + position.width / 2, 140), window.innerWidth - 140), // Screen edges bata tadha rakhne
    y: Math.max(position.y - toolbarHeight - 15, 60), // Selection ko maathi position garne, top bata min distance
  };

  return (
    <AnimatePresence>
      {isToolbarVisible && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.2, type: "spring", stiffness: 500 }}
          className="fixed z-[9999] transform -translate-x-1/2 pointer-events-auto"
          style={{
            left: toolbarPosition.x,
            top: toolbarPosition.y,
          }}
        >
          <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg rounded-2xl p-2 border border-gray-200/50 dark:border-gray-700/50 shadow-2xl ai-toolbar">
            <div className="flex items-center gap-1">
              {customActions && customActions.length > 0 ? (
                // Adapter bata provide gariyeko cha bhane custom actions use garne
                customActions.map((action) => (
                  <Button
                    key={action.id}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAction(action.action);
                    }}
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-xl relative group hover:bg-emerald-100 dark:hover:bg-emerald-900/20 hover:scale-105 transition-all duration-200 cursor-pointer"
                    aria-label={action.label}
                  >
                    <span className="text-emerald-600 dark:text-emerald-400">{action.icon}</span>
                    <span className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 bg-emerald-800 dark:bg-emerald-700 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none shadow-lg">
                      {action.label}
                    </span>
                  </Button>
                ))
              ) : (
                // Custom actions provide gariyeko chaina bhane default actions use garne
                <>
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAction('explain');
                    }}
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-xl relative group hover:bg-emerald-100 dark:hover:bg-emerald-900/20 hover:scale-105 transition-all duration-200 cursor-pointer"
                    aria-label="Explain Selection"
                  >
                    <Info className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 bg-emerald-800 dark:bg-emerald-700 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none shadow-lg">
                      Explain
                    </span>
                  </Button>
                  
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAction('summarize');
                    }}
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-xl relative group hover:bg-emerald-100 dark:hover:bg-emerald-900/20 hover:scale-105 transition-all duration-200 cursor-pointer"
                    aria-label="Summarize Selection"
                  >
                    <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 bg-emerald-800 dark:bg-emerald-700 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none shadow-lg">
                      Summarize
                    </span>
                  </Button>
                  
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAction('chat');
                    }}
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-xl relative group hover:bg-emerald-100 dark:hover:bg-emerald-900/20 hover:scale-105 transition-all duration-200 cursor-pointer"
                    aria-label="Chat about Selection"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 bg-emerald-800 dark:bg-emerald-700 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none shadow-lg">
                      Chat
                    </span>
                  </Button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FloatingSelectionToolbar;

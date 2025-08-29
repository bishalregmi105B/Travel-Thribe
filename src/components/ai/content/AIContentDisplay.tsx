"use client";

import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import MarkdownRenderer from '../markdown/MarkdownRenderer';
import { Sparkles, BookOpen, ScrollText, Lightbulb, Plus } from 'lucide-react';
import { AIContentDisplayProps, AssistantMode } from '../types/AIAssistantTypes';

interface Props extends AIContentDisplayProps {
  streamingResponse?: string;
}

const AIContentDisplay: React.FC<Props> = ({
  aiResponse,
  isLoading,
  mode,
  streamingResponse
}) => {
  // Chat mode ma content display nadekhaaune
  if (mode === 'chat') return null;

  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const contentElement = contentRef.current;
    if (!contentElement) return;

    // Parent elements ma scroll propagation rokne
    const preventPropagation = (e: WheelEvent) => {
      const { scrollTop, scrollHeight, clientHeight } = contentElement;
      const isAtTop = scrollTop <= 0;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 1;

      // Scroll garne direction mileko bela matra edges ma propagation allow garne
      if ((isAtTop && e.deltaY < 0) || (isAtBottom && e.deltaY > 0)) {
        return; // Browser lai scroll handle garna dine
      }

      // Natra, scroll events lai yo element bhitra nai rakhne
      e.stopPropagation();
    };

    // Content change huda auto-scroll garera bottom ma jaane
    if (isLoading && streamingResponse) {
      contentElement.scrollTop = contentElement.scrollHeight;
    }
    
    contentElement.addEventListener('wheel', preventPropagation);
    return () => contentElement.removeEventListener('wheel', preventPropagation);
  }, [isLoading, streamingResponse, aiResponse]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="ai-markdown-content flex flex-col h-full"
    >
      <div 
        ref={contentRef}
        className="p-3 sm:p-4 md:p-6 overflow-y-auto flex-1 overscroll-contain scroll-smooth custom-scrollbar smooth-scroll" 
        style={{ scrollBehavior: 'smooth' }}
        onClick={(e) => e.stopPropagation()}
      >
        {(aiResponse || isLoading || streamingResponse) ? (
          <div className="prose dark:prose-invert max-w-none animate-fadeIn w-full pb-20">
            <div className="relative">
              {/* Streaming huda subtle typing indicator dekhaaune */}
              {isLoading && streamingResponse && (
                <div className="absolute -top-5 left-0 flex items-center space-x-1 opacity-60 dark:opacity-40">
                  <span className="w-1.5 h-1.5 bg-primary-500 dark:bg-primary-400 rounded-full animate-pulse" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-primary-500 dark:bg-primary-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-primary-500 dark:bg-primary-400 rounded-full animate-pulse" style={{ animationDelay: '600ms' }}></span>
                </div>
              )}
              
              {/* Markdown content dekhaaune - completed response or streaming */}
              <MarkdownRenderer content={
                aiResponse || 
                (streamingResponse || '')
              } />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400 p-6 space-y-4">
            <span className="mb-2">
              <Sparkles className="h-10 w-10 text-primary-500 dark:text-primary-400 animate-pulse-slow" />
            </span>
            <h3 className="text-xl font-medium text-gray-700 dark:text-gray-300 mb-2">
              AI Note Assistant
            </h3>
            <p className="max-w-md leading-relaxed">
              Select text from your notes to get explanations, summaries, or quiz questions. Or start a chat to ask specific questions.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default AIContentDisplay;

"use client";

import React from 'react';
import { 
  Sparkles, 
  BookOpen, 
  HelpCircle, 
  MessageCircle, 
  ArrowUpRight, 
  Copy, 
  X,
  PencilRuler,
  Zap,
  Info
} from 'lucide-react';
import { AssistantToolbarProps, AssistantMode } from '../types/AIAssistantTypes';

// Import shadcn/ui components
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Reusable toolbar for the AI Assistant component
 * Shows action buttons based on enabled modes
 */
const AssistantToolbar: React.FC<AssistantToolbarProps> = ({
  mode,
  enabledModes,
  isMinimized,
  actions,
  customActions = [],
  aiResponse
}) => {
  if (isMinimized) return null;

  const isActiveMode = (currentMode: AssistantMode) => mode === currentMode;
  
  // Icon mapping for each mode
  const modeIcons = {
    'summary': <BookOpen className="h-4 w-4" />,
    'explain': <Info className="h-4 w-4" />,
    'quiz': <PencilRuler className="h-4 w-4" />,
    'expand': <Zap className="h-4 w-4" />,
    'chat': <MessageCircle className="h-4 w-4" />
  };

  return (
    <div className="px-3 sm:px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 overflow-x-auto">
      <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
        {/* Summary button */}
        {enabledModes.includes('summary') && (
          <Button
            onClick={actions.generateSummary}
            variant={isActiveMode('summary') ? "default" : "ghost"}
            size="sm"
            className={cn(
              "h-8 gap-1 text-xs px-2 sm:px-3 rounded-lg transition-all duration-200",
              isActiveMode('summary') 
                ? "bg-emerald-600 text-white hover:bg-emerald-700" 
                : "hover:bg-gray-200 dark:hover:bg-gray-700"
            )}
            title="Generate a summary"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Summary</span>
          </Button>
        )}
        
        {/* Explain button */}
        {enabledModes.includes('explain') && (
          <Button
            onClick={actions.explainConcept}
            variant={isActiveMode('explain') ? "default" : "ghost"}
            size="sm"
            className={cn(
              "h-8 gap-1 text-xs px-2 sm:px-3 rounded-lg transition-all duration-200",
              isActiveMode('explain') 
                ? "bg-emerald-600 text-white hover:bg-emerald-700" 
                : "hover:bg-gray-200 dark:hover:bg-gray-700"
            )}
            title="Get an explanation"
          >
            <Info className="h-3.5 w-3.5" />
            <span className="hidden xs:inline sm:inline">Explain</span>
          </Button>
        )}
        
        {/* Quiz button */}
        {enabledModes.includes('quiz') && (
          <Button
            onClick={actions.generateQuiz}
            variant={isActiveMode('quiz') ? "default" : "ghost"}
            size="sm"
            className={cn(
              "h-8 gap-1 text-xs px-2 sm:px-3 rounded-lg transition-all duration-200",
              isActiveMode('quiz') 
                ? "bg-emerald-600 text-white hover:bg-emerald-700" 
                : "hover:bg-gray-200 dark:hover:bg-gray-700"
            )}
            title="Generate a quiz"
          >
            <PencilRuler className="h-3.5 w-3.5" />
            <span className="hidden xs:inline sm:inline">Quiz</span>
          </Button>
        )}
        
        {/* Expand button */}
        {enabledModes.includes('expand') && (
          <Button
            onClick={actions.expandContent}
            variant={isActiveMode('expand') ? "default" : "ghost"}
            size="sm"
            className={cn(
              "h-8 gap-1 text-xs px-2 sm:px-3 rounded-lg transition-all duration-200",
              isActiveMode('expand') 
                ? "bg-emerald-600 text-white hover:bg-emerald-700" 
                : "hover:bg-gray-200 dark:hover:bg-gray-700"
            )}
            title="Expand on this topic"
          >
            <Zap className="h-3.5 w-3.5" />
            <span className="hidden xs:inline sm:inline">Expand</span>
          </Button>
        )}
        
        {/* Chat button */}
        {enabledModes.includes('chat') && (
          <Button
            onClick={actions.switchToChat}
            variant={isActiveMode('chat') ? "default" : "ghost"}
            size="sm"
            className={cn(
              "h-8 gap-1 text-xs px-2 sm:px-3 rounded-lg transition-all duration-200",
              isActiveMode('chat') 
                ? "bg-emerald-600 text-white hover:bg-emerald-700" 
                : "hover:bg-gray-200 dark:hover:bg-gray-700"
            )}
            title="Chat with AI"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span className="hidden xs:inline sm:inline">Chat</span>
          </Button>
        )}
        
        {/* Custom action buttons from adapters */}
        {customActions.map((action) => (
          <Button
            key={action.id}
            onClick={action.handler}
            variant={isActiveMode(action.mode || 'summary') ? "secondary" : "ghost"}
            size="sm"
            className="h-8 gap-1 text-xs"
            title={action.label}
          >
            {action.icon}
            <span>{action.label}</span>
          </Button>
        ))}
        
        {/* Copy button - only show when we have a response */}
        {aiResponse && mode !== 'chat' && (
          <Button
            onClick={actions.copyToClipboard}
            variant="ghost"
            size="sm"
            className="h-8 gap-1 text-xs ml-auto"
            title="Copy response"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Copy</span>
          </Button>
        )}

        {/* Render any custom action buttons */}
        {customActions.map((action, index) => (
          <Button
            key={`custom-action-${index}`}
            onClick={action.handler}
            variant="ghost"
            size="sm"
            className="h-8 gap-1 text-xs"
            title={action.label}
          >
            {action.icon}
            <span>{action.label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
};

export default AssistantToolbar;

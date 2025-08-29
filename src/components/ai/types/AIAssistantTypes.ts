// import { Note } from '@/types/notes';
// import { Question } from '@/services/questionService';
import { ChatMessage } from '@/lib/ai-service';

// AI assistant le support garne content ko type haru
export type AIContentType = 
  // Education types (legacy)
  | 'notes' | 'question' | 'course' | 'lesson' | 'article' | 'quiz_results' 
  // Tourism types
  | 'tourism_homepage' | 'place_detail' | 'navigation' | 'accommodation_search' | 'accommodation_detail'
  | 'local_services' | 'guide_services' | 'category_exploration' | 'booking_management'
  | 'favorites_planning' | 'user_profile' | 'admin_dashboard'
  // Generic fallback
  | 'generic';

// Assistant ko modes haru
export type AssistantMode = 
  | 'summary' | 'explain' | 'quiz' | 'expand' | 'selection' | 'chat'
  // Tourism-specific detailed modes
  | 'activities' | 'visiting_guide' | 'cultural_info' | 'photography' | 'local_experience' | 'transportation'
  | 'top_destinations' | 'trip_planning' | 'seasonal_guide' | 'preparation_guide' | 'difficulty_levels' | 'budget_planning';

// Toolbar ko lagi selection position
export type SelectionPosition = {
  x: number;
  y: number;
  height: number;
  width: number;
};

// Auto-suggestion ko lagi suggest garne questions
export type SuggestedQuestion = {
  id: string;
  text: string;
};

// Streaming responses ko lagi callbacks
export interface StreamCallbacks {
  onStart: () => void;
  onChunk: (chunk: string) => void;
  onComplete: (fullResponse: string) => void;
  onError: (err: any) => void;
}

// AI assistant ko lagi custom action
export interface CustomAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  handler: () => void;
  mode?: AssistantMode;
}

// Floating selection toolbar ko lagi action
export interface ToolbarAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: string;
  tooltip: string;
}

// Note: We're using ToolbarAction for both toolbar buttons and tabs for consistency

// Suggestion bubble ko lagi action
export interface SuggestionAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: string;
}

// Core AIAssistant component ko lagi props
export interface AIAssistantProps {
  content: string;
  contentType: AIContentType;
  contentTitle?: string;
  initialMode?: AssistantMode;
  systemPrompt?: string;
  enabledModes?: AssistantMode[];
  customActions?: CustomAction[];
  toolbarActions?: ToolbarAction[];
  suggestionActions?: SuggestionAction[];
  onClose?: () => void;
}

// Props for specialized content-specific assistants
// export interface NoteAssistantProps {
//   note: Note;
//   onClose?: () => void;
// }

// export interface QuestionAssistantProps {
//   question: Question;
//   onClose?: () => void;
// }

// Toolbar components ko lagi props
export interface AssistantToolbarProps {
  mode: AssistantMode;
  enabledModes: AssistantMode[];
  isMinimized: boolean;
  actions: {
    generateSummary: () => void;
    explainConcept: () => void;
    generateQuiz: () => void;
    expandContent: () => void;
    switchToChat: () => void;
    copyToClipboard: () => void;
    closeAssistant: () => void;
  };
  customActions?: CustomAction[];
  aiResponse: string | null;
}

export interface FloatingSelectionToolbarProps {
  position: SelectionPosition | null;
  handleSelectionAction: (actionType: string) => void;
  isToolbarVisible: boolean;
}

export interface AutoSuggestionBubbleProps {
  position: {
    x: number;
    y: number;
  };
  selectedText: string;
  isVisible: boolean;
  onAction: (actionType: string) => void;
  customActions?: SuggestionAction[];
}

// Chat components ko lagi props
export interface ChatInterfaceProps {
  messages: ChatMessage[];
  chatInput: string;
  setChatInput: (input: string) => void;
  submitChatMessage: () => void;
  isLoading: boolean;
  streamingResponse?: string;
}

// Content display components ko lagi props
export interface AIContentDisplayProps {
  aiResponse: string | null;
  isLoading: boolean;
  mode: AssistantMode;
  streamingResponse?: string;
}

// Loading indicator ko lagi props
export interface LoadingIndicatorProps {
  message?: string;
  streamingResponse?: string;
}

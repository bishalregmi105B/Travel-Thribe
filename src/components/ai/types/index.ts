// import { Note } from '@/types/notes';
import { ChatMessage } from '@/lib/ai-service';

// Common types used across AI components

export type AssistantMode = 'summary' | 'explain' | 'quiz' | 'expand' | 'selection' | 'chat';

export type SelectionPosition = {
  x: number;
  y: number;
  height: number;
  width: number;
};

export type SuggestedQuestion = {
  id: string;
  text: string;
};

export interface StreamCallbacks {
  onStart: () => void;
  onChunk: (chunk: string) => void;
  onComplete: (fullResponse: string) => void;
  onError: (err: any) => void;
}

export interface CallbackHandlers {
  onStart: () => void;
  onChunk: (chunk: string) => void;
  onComplete: (fullResponse: string) => void;
  onError: (err: any) => void;
}

// Component Props Interfaces

// export interface AINoteAssistantProps {
//   note: Note;
//   onClose?: () => void;
// }

export interface MarkdownRendererProps {
  content: string;
}

export interface FloatingSelectionToolbarProps {
  position: SelectionPosition | null;
  handleSelectionAction: (actionType: string) => void;
  isToolbarVisible: boolean;
}

export interface AutoSuggestionBubbleProps {
  position: SelectionPosition | null;
  selectedText: string;
  isVisible: boolean;
  onActionComplete: (response: string) => void;
  onClose: () => void;
}

export interface AINoteToolbarProps {
  mode: AssistantMode;
  generateSummary: () => void;
  explainConcept: () => void;
  generateQuiz: () => void;
  expandContent: () => void;
  toggleMinimize: () => void;
  isMinimized: boolean;
  closeAssistant: () => void;
  copyToClipboard: () => void;
  switchToChat: () => void;
  aiResponse: string | null;
}

export interface ChatInterfaceProps {
  messages: ChatMessage[];
  chatInput: string;
  setChatInput: (input: string) => void;
  submitChatMessage: () => void;
  isLoading: boolean;
}

export interface AIContentDisplayProps {
  aiResponse: string | null;
  isLoading: boolean;
  mode: AssistantMode;
  onModeChange?: (mode: AssistantMode) => void;
}

export interface LoadingIndicatorProps {
  message?: string;
  streamingResponse?: string;
}

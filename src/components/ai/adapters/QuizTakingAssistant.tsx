"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../core/AIAssistant';
import { AIAssistantProps, ToolbarAction, SuggestionAction, AIContentType, AssistantMode } from '../types/AIAssistantTypes';
import { HelpCircle, Lightbulb, MessageSquare, RefreshCw, CheckCircle, XCircle } from 'lucide-react';


interface QuizOption {
  option_id: string;
  option_text: string;
  is_correct: boolean;
}

interface QuizQuestion {
  question_id: string;
  question_text: string;
  options: QuizOption[];
  difficulty?: string;
  explanation?: string;
  topic_title?: string;
  marks?: number;
}

interface QuizTakingAssistantProps {
  quizTitle: string;
  currentQuestion: QuizQuestion;
  currentHint?: string; 
  isAttempted: boolean;
  userSelectedOptionId?: string;
  onClose?: () => void;
}

const QuizTakingAssistant: React.FC<QuizTakingAssistantProps> = ({
  quizTitle,
  currentQuestion,
  currentHint,
  isAttempted,
  userSelectedOptionId,
  onClose,
}) => {

  const userSelectedOptionText = useMemo(() => {
    if (!userSelectedOptionId) return undefined;
    return currentQuestion.options.find(opt => opt.option_id === userSelectedOptionId)?.option_text;
  }, [userSelectedOptionId, currentQuestion.options]);

  const systemPrompt = useMemo(() => {
    let prompt = `You are an AI assistant helping a student practice a quiz on the topic of "${quizTitle}".\n`;
    prompt += `The current question is: "${currentQuestion.question_text}"\n`;
    prompt += `Options:\n${currentQuestion.options.map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt.option_text}`).join('\n')}\n\n`;
    prompt += `If you're unsure of something, acknowledge that. Use markdown formatting for better readability. Your primary goal is to help the student understand the question and concepts WITHOUT giving away the direct answer or confirming correctness before they attempt, unless explicitly asked to explain after an attempt.\n`;
    const correctOption = currentQuestion.options.find(opt => opt.is_correct);

    if (isAttempted && userSelectedOptionText) {
      prompt += `The user has attempted this question and selected: "${userSelectedOptionText}".\n`;
      if (correctOption) {
        const correctOptionIndex = currentQuestion.options.indexOf(correctOption);
        const correctOptionLabel = correctOptionIndex !== -1 ? String.fromCharCode(65 + correctOptionIndex) : "Correct Option";
        prompt += `For your information, the correct option for this question is ${correctOptionLabel}: "${correctOption.option_text}". When explaining why an answer is right or wrong, please base your reasoning on this correct option and the provided question context.\n`;
      }
    }
    if (currentHint) {
      prompt += `A pre-defined hint is available: "${currentHint}". You can use or elaborate on this if asked for a hint.\n`;
    }
    
    
    prompt += `When asked to rephrase the question, refer to the question text: '${currentQuestion.question_text}' and its options provided above. Your goal is to make it easier to understand without changing its core meaning or giving away the answer. `;
    prompt += `When asked for a hint, consider the question text: '${currentQuestion.question_text}' and its options. If a pre-defined hint ('${currentHint || 'none available'}') is available, use or elaborate on it. Otherwise, provide a conceptual clue related to the core concept being tested. `;
    prompt += `If asked to explain a concept after an attempt, explain the underlying principles. If asked why their answer was right/wrong (after attempt), explain the reasoning based on the provided correct option information. For general chat, be helpful and conversational regarding the quiz context.`;
    return prompt;
  }, [quizTitle, currentQuestion, currentHint, isAttempted, userSelectedOptionText]);

  const contentForAI = useMemo(() => {
    let content = `Quiz Topic: ${quizTitle}\n\n`;
    content += `Current Question:\n${currentQuestion.question_text}\n\n`;
    content += `Options:\n${currentQuestion.options.map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt.option_text}`).join('\n')}\n`;
    if (isAttempted && userSelectedOptionText) {
        content += `\nUser's selected answer: ${userSelectedOptionText}\n`;
    }
    
    return content;
  }, [quizTitle, currentQuestion, isAttempted, userSelectedOptionText]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => {
    const actions: ToolbarAction[] = [
      {
        id: 'rephrase_question',
        label: 'Rephrase Question',
        icon: <RefreshCw className="h-4 w-4" />,
        action: 'Can you rephrase this question in simpler terms?',
        tooltip: 'Get the current question explained in different words'
      },
      {
        id: 'give_hint',
        label: 'Give Hint',
        icon: <Lightbulb className="h-4 w-4" />,
        action: 'Can you give me a hint for this question?',
        tooltip: 'Receive a hint for the current question'
      },
    ];

    if (isAttempted) {
      actions.push({
        id: 'explain_concept',
        label: 'Explain Concept',
        icon: <HelpCircle className="h-4 w-4" />,
        action: 'Can you explain the concept behind this question?',
        tooltip: 'Understand the concept behind this question (after attempting)'
      });
      actions.push({
        id: 'evaluate_my_answer',
        label: 'Why Right/Wrong?',
        icon: userSelectedOptionId && currentQuestion.options.find(o=>o.option_id === userSelectedOptionId)?.is_correct ? <CheckCircle className="h-4 w-4 text-green-500" /> : <XCircle className="h-4 w-4 text-red-500" />,
        action: 'Why was my answer correct or incorrect?',
        tooltip: 'Explain why your selected answer was correct or incorrect'
      });
    }
    actions.push({
      id: 'general_quiz_chat',
      label: 'General Chat',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask a general question about this quiz question'
    });

    return actions;
  }, [isAttempted, userSelectedOptionId, currentQuestion.options]);

  const suggestionActions = useMemo<SuggestionAction[]>(() => {
    const suggestions: SuggestionAction[] = [
      { id: 'rephrase_q', label: 'Can you rephrase this question?', icon: <RefreshCw className="h-4 w-4" />, action: 'Can you rephrase this question in simpler terms?' },
      { id: 'hint_please', label: 'I need a hint.', icon: <Lightbulb className="h-4 w-4" />, action: 'Can you give me a hint for this question?' },
    ];
    if (isAttempted) {
      suggestions.push({ id: 'explain_c', label: 'Explain the concept here.', icon: <HelpCircle className="h-4 w-4" />, action: 'Can you explain the concept behind this question?' });
      suggestions.push({ id: 'why_rw', label: 'Why was my answer right/wrong?', icon: <HelpCircle className="h-4 w-4" />, action: 'Why was my answer correct or incorrect?' });
    }
    return suggestions;
  }, [isAttempted]);

  const enabledModes: AssistantMode[] = ['chat']; 

  return (
    <AIAssistant
      content={contentForAI}
      contentType={'quiz_question' as AIContentType} 
      contentTitle={`Quiz: ${currentQuestion.question_text.substring(0, 30)}...`}
      initialMode="chat"
      systemPrompt={systemPrompt}
      enabledModes={enabledModes}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
        
    />
  );
};

export default QuizTakingAssistant;

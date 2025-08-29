"use client";

import React, { useMemo, useEffect, useRef } from 'react';
import AIAssistant from '../core/AIAssistant';
import { ToolbarAction, SuggestionAction, AIContentType, AssistantMode } from '../types/AIAssistantTypes';
import { HelpCircle, BookOpen, Edit, Lightbulb, ListChecks } from 'lucide-react';
import aiService from '@/lib/ai-service';

interface QuizOption {
  option_id: string;
  option_text: string;
  is_correct: boolean;
}

interface QuizQuestion {
  question_id: string;
  question_text: string;
  options: QuizOption[];
}

interface QuizResultItem {
  questionId: string;
  correct: boolean;
  selectedOption: string;
  correctOption: string;
}

interface QuizResultsAssistantProps {
  quizTitle: string;
  questions: QuizQuestion[];
  resultsData: QuizResultItem[];
  score: number;
  onClose?: () => void;
}

const QuizResultsAssistant: React.FC<QuizResultsAssistantProps> = ({
  quizTitle,
  questions,
  resultsData,
  score,
  onClose,
}) => {
  const isInitializedRef = useRef<boolean>(false);
  
  // Prepare questions and answers data for the AI
  const questionAnalysis = useMemo(() => {
    return resultsData.map(result => {
      const question = questions.find(q => q.question_id === result.questionId);
      if (!question) return null;
      
      const selectedOption = question.options.find(o => o.option_id === result.selectedOption);
      
      const correctOption = question.options.find(o => o.is_correct === true);
      
      const wasAnswered = result.selectedOption && result.selectedOption !== 'Not Answered';
      
      return {
        question: question.question_text,
        userAnswer: selectedOption?.option_text || (wasAnswered ? "Unknown option" : "Not answered"),
        correctAnswer: correctOption?.option_text || "Unknown",
        isCorrect: result.correct,
        wasAnswered: wasAnswered
      };
    }).filter(Boolean); 
  }, [questions, resultsData]);

  const incorrectQuestions = useMemo(() => {
    return questionAnalysis.filter(q => q?.wasAnswered && !q?.isCorrect);
  }, [questionAnalysis]);
  
  const unansweredQuestions = useMemo(() => {
    return questionAnalysis.filter(q => !q?.wasAnswered);
  }, [questionAnalysis]);

  const contentForAI = useMemo(() => {
    let content = `Quiz: ${quizTitle}\n`;
    content += `Total Score: ${score.toFixed(2)}%\n\n`;
    
    content += `Questions and Answers:\n`;
    questionAnalysis.forEach((qa, index) => {
      if (!qa) return;
      content += `${index + 1}. ${qa.question}\n`;
      
      if (qa.wasAnswered) {
        content += `   User answered: ${qa.userAnswer} (${qa.isCorrect ? "Correct" : "Incorrect"})\n`;
        if (!qa.isCorrect) {
          content += `   Correct answer: ${qa.correctAnswer}\n`;
        }
      } else {
        content += `   User did not answer this question\n`;
        content += `   Correct answer: ${qa.correctAnswer}\n`;
      }
      content += `\n`;
    });
    
    if (incorrectQuestions.length > 0 || unansweredQuestions.length > 0) {
      content += `\nAreas for improvement:\n`;
      
      if (incorrectQuestions.length > 0) {
        content += `The user answered ${incorrectQuestions.length} question(s) incorrectly out of ${questionAnalysis.length} total questions.\n`;
      }
      
      if (unansweredQuestions.length > 0) {
        content += `The user did not answer ${unansweredQuestions.length} question(s).\n`;
      }
    }
    
    return content;
  }, [quizTitle, score, questionAnalysis, incorrectQuestions.length]);

  const systemPrompt = useMemo(() => {
    let prompt = `You are an educational AI tutor for Ashlya Academy providing feedback and guidance on quiz results. If you're unsure of something, acknowledge that. Use markdown formatting for better readability. 
`;
    
    prompt += `\n\nThe user has completed a quiz titled "${quizTitle}" with a score of ${score.toFixed(2)}%.`;
    
    if (incorrectQuestions.length > 0 || unansweredQuestions.length > 0) {
      if (incorrectQuestions.length > 0) {
        prompt += `\n\nThe user answered ${incorrectQuestions.length} question(s) incorrectly. `;
      }
      
      if (unansweredQuestions.length > 0) {
        prompt += `\n\nThe user did not answer ${unansweredQuestions.length} question(s). `;
      }
      
      prompt += `Focus on explaining the concepts behind these incorrect or unanswered questions and provide helpful learning recommendations.`;
    } else {
      prompt += `\n\nThe user answered all questions correctly. Provide positive reinforcement and suggest ways to deepen understanding of these concepts.`;
    }
    
    prompt += `\n\n**When explaining concepts:**

- Break down complex topics into simpler components
- Use analogies when helpful
- Connect the concept to practical, real-world applications
- Suggest additional resources or practice exercises
- Highlight common misconceptions related to incorrect answers`;
    
    prompt += `\n\nBe encouraging, supportive, and focus on growth mindset rather than pointing out failures.`;

    prompt += `\n\n**You MUST respond to different toolbar actions - this is CRITICAL:**

- For "explain_mistakes": Provide detailed explanations for each incorrect answer, focusing on concepts and misconceptions
- For "study_recommendations": Offer personalized study recommendations based on the specific questions the user got wrong
- For "concept_review": Summarize the main concepts covered in this quiz that need reinforcement
- For "practice": Generate additional practice questions similar to the ones the user struggled with`;

    prompt += `\n\n**For your reference, here's a summary of the quiz results:**

- Quiz title: ${quizTitle}
- Score: ${score.toFixed(2)}%
- Total questions: ${questions.length}
- Incorrect answers: ${incorrectQuestions.length}
- Unanswered questions: ${unansweredQuestions.length}`;

    return prompt;
  }, [quizTitle, score, incorrectQuestions.length, questions.length]);

  useEffect(() => {
    if (!isInitializedRef.current) {
      isInitializedRef.current = true;
      
    }
  }, [quizTitle, questions.length, resultsData.length, score, incorrectQuestions.length]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'explain_mistakes',
      label: 'Explain Mistakes',
      icon: <HelpCircle className="h-4 w-4" />,
      action: 'explain_mistakes', 
      tooltip: 'Get detailed explanations for incorrect answers'
    },
    {
      id: 'study_recommendations',
      label: 'Study Tips',
      icon: <BookOpen className="h-4 w-4" />,
      action: 'study_recommendations', 
      tooltip: 'Get personalized study recommendations'
    },
    {
      id: 'concept_review',
      label: 'Review Concepts',
      icon: <ListChecks className="h-4 w-4" />,
      action: 'concept_review', 
      tooltip: 'Review key concepts from this quiz'
    },
    {
      id: 'practice_exercises',
      label: 'Practice',
      icon: <Edit className="h-4 w-4" />,
      action: 'practice', // Custom action
      tooltip: 'Get additional practice exercises'
    }
  ], []);

  // Define suggested questions specifically about incorrect answers
  const suggestionActions = useMemo<SuggestionAction[]>(() => {
    const suggestions: SuggestionAction[] = [
      { 
        id: 'why_wrong', 
        label: 'Why were my answers incorrect?', 
        icon: <HelpCircle className="h-4 w-4" />, 
        action: 'explain_mistakes' // Match custom action
      },
      { 
        id: 'improve', 
        label: 'How can I improve my understanding?', 
        icon: <Lightbulb className="h-4 w-4" />, 
        action: 'study_recommendations' // Match custom action
      }
    ];
    
    // Add question-specific suggestions for incorrect answers
    incorrectQuestions.slice(0, 2).forEach((q, i) => {
      if (q) {
        suggestions.push({
          id: `explain_q${i}`,
          label: `Explain: "${q.question.substring(0, 30)}..."`,
          icon: <HelpCircle className="h-4 w-4" />,
          action: 'explain_mistakes' // Match custom action
        });
      }
    });
    
    return suggestions;
  }, [incorrectQuestions]);

  const enabledModes: AssistantMode[] = ['chat', 'explain', 'expand'];

  return (
    <AIAssistant
      content={contentForAI}
      contentType={'quiz_results' as AIContentType}
      contentTitle={`Quiz Results: ${quizTitle}`}
      initialMode="chat"
      systemPrompt={systemPrompt}
      enabledModes={enabledModes}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default QuizResultsAssistant; 
"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MessageCircle } from 'lucide-react';
import aiService from '@/lib/ai-service';
import { SuggestedQuestion } from '../types';

interface AutoSuggestionBubbleProps {
  position: {
    x: number;
    y: number;
  };
  selectedText: string;
  isVisible: boolean;
  onAction: (actionType: string) => void;
}

const AutoSuggestionBubble: React.FC<AutoSuggestionBubbleProps> = ({
  position,
  selectedText,
  isVisible,
  onAction
}) => {
  const [loading, setLoading] = useState(false);
  const [bubbleExpanded, setBubbleExpanded] = useState(false);
  const [quickQuestion, setQuickQuestion] = useState('');
  const [suggestedQuestions, setSuggestedQuestions] = useState<SuggestedQuestion[]>([]);
  const [streamingResponse, setStreamingResponse] = useState('');

  if (!position || !isVisible || !selectedText) return null;

  // Calculate positioning for the bubble
  const bubblePosition = {
    x: position.x,
    y: position.y
  };

  const handleBubbleExpand = () => {
    setBubbleExpanded(true);
    // Generate suggested questions related to the selection
    if (suggestedQuestions.length === 0 && selectedText) {
      generateSuggestedQuestions();
    }
  };

  const generateSuggestedQuestions = async () => {
    try {
      // Using general completion API instead of a specific method
      const response = await aiService.getCompletion(
        `Generate 3 concise questions about the following text: "${selectedText}". Return only the questions in a JSON array format.`
      );
      try {
        // Try to parse the response as JSON
        const parsedResponse = JSON.parse(response);
        if (Array.isArray(parsedResponse)) {
          setSuggestedQuestions(parsedResponse.map((q: string, idx: number) => ({
            id: `q-${idx}`,
            text: q,
          })));
        }
      } catch (parseError) {
        // Fallback if response is not valid JSON
        const questions = response
          .split('\n')
          .filter(line => line.trim().length > 0)
          .slice(0, 3);
          
        setSuggestedQuestions(questions.map((q: string, idx: number) => ({
          id: `q-${idx}`,
          text: q,
        })));
      }
    } catch (error) {
      console.error("Error generating questions:", error);
    }
  };

  const handleAnswerQuickQuestion = async (questionText: string) => {
    try {
      const result = await aiService.getCompletion(
        `Question about the following text: "${selectedText}"

Question: ${questionText}

Provide a concise, accurate answer based solely on the information in the text.`
      );

      // Display the streaming response animation
      let displayedText = '';
      const words = result.split(' ');
      
      for (let i = 0; i < words.length; i++) {
        displayedText += words[i] + ' ';
        setStreamingResponse(displayedText);
        await new Promise(resolve => setTimeout(resolve, 40)); // Adjust typing speed
      }
      
      // When done, give a short delay before closing
      setTimeout(() => {
        onAction('quickAnswer');
      }, 2000);
      
    } catch (error) {
      console.error('Error answering question:', error);
      setLoading(false);
    }
  };
  
  const generateQuickQuestion = async () => {
    setLoading(true);
    try {
      setStreamingResponse('');
      // Generate a natural question about the selection
      const response = await aiService.getCompletion(
        `Generate a concise natural language question about this text snippet: "${selectedText}". Return only the question with no other text.`
      );
      setQuickQuestion(response);
      
      // Immediately answer this quick question
      handleAnswerQuickQuestion(response);
    } catch (error) {
      console.error('Error generating quick question:', error);
      setLoading(false);
    }
  };

  const handleSubmitQuestion = async () => {
    if (!quickQuestion.trim() && !selectedText) return;
    
    setLoading(true);
    setStreamingResponse('');
    
    try {
      // Use getCompletionStream instead of a specific method
      await aiService.getCompletionStream(
        `The following is a selection from educational content: "${selectedText}"

Question about this selection: ${quickQuestion || "Explain this selection"}

Please provide a clear, helpful response:`,
        {
          onStart: () => {
            setStreamingResponse('Processing...');
          },
          onChunk: (chunk: string) => {
            setStreamingResponse(prev => prev + chunk);
          },
          onComplete: (fullResponse: string) => {
            setLoading(false);
            onAction('answer');
            setQuickQuestion('');
            setBubbleExpanded(false);
          },
          onError: (err: any) => {
            setLoading(false);
            console.error("Error:", err);
          }
        }
      );
    } catch (error) {
      setLoading(false);
      console.error("Error submitting question:", error);
    }
  };

  const handleSelectAction = (action: string) => {
    setLoading(false);
    setBubbleExpanded(false);
    setStreamingResponse('');
    onAction(action);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className="fixed z-50"
          style={{
            left: bubblePosition.x,
            top: bubblePosition.y,
            transform: 'translateY(-50%)',
          }}
        >
          {!bubbleExpanded ? (
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-emerald-600 text-white p-3 rounded-full shadow-lg cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleBubbleExpand();
              }}
            >
              <MessageCircle className="h-5 w-5" />
            </motion.div>
          ) : (
            <motion.div
              initial={{ width: 'auto' }}
              animate={{ width: '280px' }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <div className="flex items-center">
                  <Sparkles className="h-4 w-4 text-emerald-600 mr-2" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Ask about this selection</span>
                </div>
                <div className="absolute top-1 right-1">
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onAction('close');
                    }} 
                    className="p-1 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 rounded-full"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="p-3">
                {suggestedQuestions.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Suggested questions:</p>
                    <div className="space-y-1.5">
                      {suggestedQuestions.map(question => (
                        <button
                          key={question.id}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setQuickQuestion(question.text);
                            handleSubmitQuestion();
                          }}
                          className="text-left text-xs px-2 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-gray-700 dark:text-gray-300 rounded-md w-full hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors duration-150"
                        >
                          {question.text}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="relative">
                  <input
                    type="text"
                    value={quickQuestion}
                    onChange={(e) => setQuickQuestion(e.target.value)}
                    placeholder="Ask a question..."
                    className="w-full px-3 py-2 text-sm bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSubmitQuestion();
                      }
                    }}
                  />
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSubmitQuestion();
                    }}
                    disabled={loading}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 disabled:opacity-50"
                  >
                    <span className="sr-only">Submit</span>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </div>
                
                {loading && (
                  <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center">
                      <div className="mr-2 h-3 w-3 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
                      <span>{streamingResponse || "Processing..."}</span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AutoSuggestionBubble;

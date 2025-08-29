"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../core/AIAssistant';
import { ToolbarAction, SuggestionAction, AssistantMode } from '../types/AIAssistantTypes';
import { 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Clock,
  Target,
  Lightbulb,
  TrendingUp,
  BookOpen,
  AlertTriangle,
  Award,
  Brain,
  BarChart3,
  Zap,
  RefreshCw,
  MessageSquare,
  Calendar
} from 'lucide-react';

// Interfaces for quiz detail data
interface QuestionDetail {
  question_id: string;
  question_text: string;
  options: Array<{
    option_id: string;
    option_text: string;
    is_correct: boolean;
  }>;
  user_selected_option_id?: string;
  correct_option_id: string;
  is_user_correct: boolean;
  difficulty: string;
  explanation?: string;
  topic_title: string;
  topic_id: number;
  time_spent?: number;
}

interface QuizSessionDetail {
  session_id: string;
  user_id: string;
  quiz_type: string;
  course_id?: string;
  score_percentage: number;
  total_questions: number;
  correct_answers: number;
  time_taken: number;
  completed_at: string;
  questions: QuestionDetail[];
}

interface QuizDetailAssistantProps {
  userName: string;
  sessionDetail: QuizSessionDetail;
  onClose?: () => void;
}

const QuizDetailAssistant: React.FC<QuizDetailAssistantProps> = ({
  userName,
  sessionDetail,
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    return `You are ${userName}'s AI Quiz Analysis Coach. You have access to their detailed quiz session data and can provide comprehensive analysis of their performance.

Your role includes:
- Analyzing question-by-question performance
- Identifying patterns in correct/incorrect answers
- Explaining concepts behind missed questions
- Providing targeted study recommendations
- Highlighting areas of strength and improvement
- Offering specific strategies for similar questions
- Celebrating achievements and progress

Context: Analyzing quiz session ${sessionDetail.session_id} (${sessionDetail.quiz_type}) with ${sessionDetail.score_percentage.toFixed(1)}% score.

Be specific in your analysis, referencing actual questions and answers when helpful. Provide actionable feedback that helps improve future performance. Balance constructive criticism with encouragement.

Use markdown formatting for clear structure and readability.`;
  }, [userName, sessionDetail]);

  const contentForAI = useMemo(() => {
    const formatTime = (seconds: number): string => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const remainingSeconds = seconds % 60;
      if (hours > 0) return `${hours}h ${minutes}m ${remainingSeconds}s`;
      if (minutes > 0) return `${minutes}m ${remainingSeconds}s`;
      return `${remainingSeconds}s`;
    };

    const correctQuestions = sessionDetail.questions.filter(q => q.is_user_correct);
    const incorrectQuestions = sessionDetail.questions.filter(q => !q.is_user_correct);
    const averageTimePerQuestion = sessionDetail.time_taken / sessionDetail.total_questions;

    // Group questions by topic
    const topicPerformance = sessionDetail.questions.reduce((acc, question) => {
      const topicKey = `${question.topic_id}-${question.topic_title}`;
      if (!acc[topicKey]) {
        acc[topicKey] = { correct: 0, total: 0, topic_title: question.topic_title };
      }
      acc[topicKey].total++;
      if (question.is_user_correct) {
        acc[topicKey].correct++;
      }
      return acc;
    }, {} as Record<string, { correct: number; total: number; topic_title: string }>);

    // Group by difficulty
    const difficultyPerformance = sessionDetail.questions.reduce((acc, question) => {
      if (!acc[question.difficulty]) {
        acc[question.difficulty] = { correct: 0, total: 0 };
      }
      acc[question.difficulty].total++;
      if (question.is_user_correct) {
        acc[question.difficulty].correct++;
      }
      return acc;
    }, {} as Record<string, { correct: number; total: number }>);

    return `Detailed Quiz Session Analysis for ${userName}

📋 SESSION OVERVIEW:
- Session ID: ${sessionDetail.session_id}
- Quiz Type: ${sessionDetail.quiz_type.toUpperCase()}
- Final Score: ${sessionDetail.score_percentage.toFixed(1)}%
- Questions: ${sessionDetail.correct_answers}/${sessionDetail.total_questions} correct
- Total Time: ${formatTime(sessionDetail.time_taken)}
- Average Time per Question: ${averageTimePerQuestion.toFixed(1)}s
- Completed: ${new Date(sessionDetail.completed_at).toLocaleString()}

✅ CORRECT ANSWERS (${correctQuestions.length}):
${correctQuestions.map((q, index) => 
  `${index + 1}. Topic: ${q.topic_title} | Difficulty: ${q.difficulty} | Time: ${q.time_spent ? q.time_spent + 's' : 'N/A'}`
).join('\n')}

❌ INCORRECT ANSWERS (${incorrectQuestions.length}):
${incorrectQuestions.map((q, index) => {
  const userOption = q.options.find(opt => opt.option_id === q.user_selected_option_id);
  const correctOption = q.options.find(opt => opt.is_correct);
  return `${index + 1}. Topic: ${q.topic_title} | Difficulty: ${q.difficulty}
   Question: ${q.question_text.substring(0, 100)}...
   Your Answer: ${userOption?.option_text.substring(0, 50) || 'Not answered'}...
   Correct Answer: ${correctOption?.option_text.substring(0, 50)}...
   ${q.explanation ? 'Explanation Available: Yes' : 'Explanation Available: No'}`;
}).join('\n\n')}

🎯 TOPIC PERFORMANCE:
${Object.entries(topicPerformance).map(([topicKey, performance]) => 
  `- ${performance.topic_title}: ${performance.correct}/${performance.total} (${((performance.correct / performance.total) * 100).toFixed(1)}%)`
).join('\n')}

📊 DIFFICULTY BREAKDOWN:
${Object.entries(difficultyPerformance).map(([difficulty, performance]) => 
  `- ${difficulty.toUpperCase()}: ${performance.correct}/${performance.total} (${((performance.correct / performance.total) * 100).toFixed(1)}%)`
).join('\n')}

🧠 DETAILED QUESTION ANALYSIS:
${sessionDetail.questions.map((question, index) => {
  const userOption = question.options.find(opt => opt.option_id === question.user_selected_option_id);
  const correctOption = question.options.find(opt => opt.is_correct);
  
  return `
QUESTION ${index + 1} ${question.is_user_correct ? '✅' : '❌'}:
Topic: ${question.topic_title}
Difficulty: ${question.difficulty}
Time Spent: ${question.time_spent ? question.time_spent + 's' : 'N/A'}

Question: ${question.question_text}

Options:
${question.options.map((opt, optIndex) => {
  let marker = `${String.fromCharCode(97 + optIndex)}.`;
  if (opt.is_correct) marker += ' [CORRECT]';
  if (opt.option_id === question.user_selected_option_id) marker += ' [YOUR CHOICE]';
  return `${marker} ${opt.option_text}`;
}).join('\n')}

${question.explanation ? `Explanation: ${question.explanation}` : 'No explanation available'}
`;
}).join('\n' + '='.repeat(80) + '\n')}`;
  }, [userName, sessionDetail]);

  const toolbarActions: ToolbarAction[] = [
    {
      id: 'performance_analysis',
      label: 'Performance Analysis',
      icon: <BarChart3 className="h-4 w-4" />,
      action: `Provide a detailed performance analysis of ${userName}'s quiz session:

1. **Overall Performance Assessment**: How did they perform relative to the quiz difficulty and type?
2. **Strengths Identification**: Which areas showed strong performance and why?
3. **Weakness Analysis**: Which topics/question types caused the most difficulty?
4. **Time Management Review**: How effectively did they manage their time?
5. **Accuracy Patterns**: Are there patterns in their correct vs incorrect answers?

Be specific about what the performance data reveals and provide constructive insights.`,
      tooltip: 'Comprehensive analysis of quiz performance'
    },
    {
      id: 'missed_questions_review',
      label: 'Review Missed Questions',
      icon: <XCircle className="h-4 w-4" />,
      action: `Focus on the questions ${userName} got wrong in this quiz session:

1. **Common Mistake Patterns**: What types of errors occurred most frequently?
2. **Conceptual Gaps**: Which concepts need reinforcement based on missed questions?
3. **Question-by-Question Breakdown**: Explain why each incorrect answer was wrong and why the correct answer is right
4. **Learning Strategies**: Specific methods to avoid similar mistakes in the future
5. **Priority Topics**: Which missed topics should be studied first?

Reference specific questions and provide clear explanations for each missed concept.`,
      tooltip: 'Deep dive into incorrect answers'
    },
    {
      id: 'concept_explanations',
      label: 'Explain Concepts',
      icon: <Lightbulb className="h-4 w-4" />,
      action: `Provide detailed explanations for the challenging concepts that appeared in ${userName}'s quiz:

1. **Core Concepts**: Break down the main topics covered in the quiz
2. **Missed Concept Analysis**: Deep dive into concepts behind incorrect answers
3. **Concept Connections**: How different topics relate to each other
4. **Real-world Applications**: Practical examples of these concepts
5. **Study Resources**: Suggested materials or approaches for mastering these concepts

Make complex concepts easy to understand with clear examples and analogies.`,
      tooltip: 'Detailed explanations of difficult concepts'
    },
    {
      id: 'improvement_strategies',
      label: 'Improvement Strategies',
      icon: <Target className="h-4 w-4" />,
      action: `Based on ${userName}'s quiz performance patterns, recommend specific improvement strategies:

1. **Study Plan**: Targeted study schedule focusing on weak areas
2. **Question-Solving Techniques**: Better approaches for similar question types
3. **Time Management Tips**: Strategies for more efficient quiz-taking
4. **Concept Reinforcement**: Methods to strengthen understanding of missed topics
5. **Practice Recommendations**: Types of questions and topics to focus on next

Provide actionable, specific strategies tailored to their performance patterns.`,
      tooltip: 'Personalized strategies for better performance'
    },
    {
      id: 'topic_deep_dive',
      label: 'Topic Deep Dive',
      icon: <BookOpen className="h-4 w-4" />,
      action: `Analyze ${userName}'s performance by topic in this quiz session:

1. **Topic-by-Topic Breakdown**: Performance analysis for each topic covered
2. **Strength Topics**: Topics where they performed well and why
3. **Challenge Topics**: Topics that need more attention with specific guidance
4. **Cross-Topic Patterns**: How performance varies across different subject areas
5. **Topic Prioritization**: Which topics to focus on first for maximum improvement

Provide specific insights for each topic area with actionable study recommendations.`,
      tooltip: 'In-depth analysis by topic'
    },
    {
      id: 'next_steps',
      label: 'Next Steps',
      icon: <TrendingUp className="h-4 w-4" />,
      action: `Based on this quiz session analysis, recommend ${userName}'s next steps:

1. **Immediate Actions**: What should they do right after reviewing this quiz?
2. **Short-term Goals**: Learning objectives for the next week
3. **Study Focus Areas**: Priority topics for concentrated study
4. **Practice Schedule**: Recommended frequency and types of practice
5. **Progress Tracking**: How to monitor improvement in identified weak areas

Provide a clear roadmap for continued learning and improvement.`,
      tooltip: 'Recommended next actions for continued learning'
    }
  ];

  const suggestionActions: SuggestionAction[] = [
    {
      id: 'celebrate_strengths',
      label: 'Celebrate My Strengths! 🎉',
      icon: <Award className="h-4 w-4" />,
      action: `Celebrate ${userName}'s strengths shown in this quiz! Highlight:
- Questions they answered confidently and correctly
- Topics where they demonstrated strong understanding
- Good time management on certain questions
- Overall positive aspects of their performance
Make this encouraging and motivating!`
    },
    {
      id: 'quick_review',
      label: 'Quick Review Summary 📝',
      icon: <FileText className="h-4 w-4" />,
      action: `Provide a concise summary of the key takeaways from ${userName}'s quiz:
- 3 main strengths demonstrated
- 3 priority areas for improvement
- Top recommendation for immediate action
- Encouraging note about their learning progress`
    },
    {
      id: 'study_tips',
      label: 'Study Tips for Next Time 💡',
      icon: <Lightbulb className="h-4 w-4" />,
      action: `Give ${userName} specific study tips based on this quiz performance:
- How to prepare better for similar quizzes
- Techniques for handling difficult questions
- Ways to improve time management
- Methods to retain information better`
    },
    {
      id: 'motivational_message',
      label: 'Motivational Message 🚀',
      icon: <RefreshCw className="h-4 w-4" />,
      action: `Provide ${userName} with an encouraging, motivational message based on their quiz effort:
- Acknowledge their dedication to learning
- Highlight progress made
- Inspire confidence for future quizzes
- Remind them that mistakes are part of learning`
    }
  ];

  return (
    <AIAssistant
      content={contentForAI}
      contentType="generic"
      contentTitle={`Quiz Session Analysis - ${sessionDetail.quiz_type}`}
      initialMode="summary"
      systemPrompt={systemPrompt}
      enabledModes={['summary', 'explain', 'chat']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default QuizDetailAssistant;
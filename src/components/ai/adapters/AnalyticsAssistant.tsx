"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../core/AIAssistant';
import { ToolbarAction, SuggestionAction, AssistantMode } from '../types/AIAssistantTypes';
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  BookOpen,
  Clock,
  Trophy,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  PieChart,
  LineChart,
  Users,
  Award,
  Calendar,
  Brain,
  Rocket,
  Star
} from 'lucide-react';

// Interfaces for analytics data
interface OverallStats {
  total_quizzes: number;
  avg_score: number;
  total_questions_attempted: number;
  total_correct_answers: number;
  total_time_spent: number;
  last_quiz_date: string;
  first_quiz_date: string;
}

interface PerformanceByType {
  quiz_type: string;
  quiz_count: number;
  avg_score: number;
  best_score: number;
  worst_score: number;
}

interface TopicPerformance {
  topic_id: number;
  topic_title?: string;
  parent_topic_id?: number;
  level?: number;
  full_path?: string;
  questions_attempted: number;
  correct_answers: number;
  accuracy_percentage: number;
  avg_time_per_question: number;
}

interface ProgressOverTime {
  quiz_date: string;
  quizzes_taken: number;
  avg_score: number;
}

interface WeakArea {
  topic_id: number;
  questions_attempted: number;
  accuracy_percentage: number;
}

interface RecentSession {
  session_id?: string;
  quiz_type: string;
  course_id: string | null;
  score_percentage: number;
  total_questions: number;
  correct_answers: number;
  time_taken: number;
  completed_at: string;
}

interface UserAnalytics {
  user_id: string;
  overall_stats: OverallStats;
  performance_by_type: PerformanceByType[];
  recent_sessions: RecentSession[];
  topic_performance: TopicPerformance[];
  progress_over_time: ProgressOverTime[];
  weak_areas: WeakArea[];
  streak_data: { current_streak: number };
  generated_at: string;
}

interface AnalyticsAssistantProps {
  userName: string;
  analytics: UserAnalytics;
  currentTab: string;
  onClose?: () => void;
}

const AnalyticsAssistant: React.FC<AnalyticsAssistantProps> = ({
  userName,
  analytics,
  currentTab,
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    return `You are ${userName}'s personal AI Learning Analytics Coach. Your role is to provide deep insights into their learning performance, identify patterns, strengths, and areas for improvement.

Your capabilities include:
- Analyzing quiz performance patterns and trends
- Identifying strengths and weaknesses across topics
- Providing personalized study recommendations
- Explaining learning analytics in simple terms
- Suggesting specific actions to improve performance
- Celebrating achievements and progress
- Comparing performance across different quiz types and time periods

Context: Currently viewing the ${currentTab} tab of their analytics dashboard.

Be encouraging yet honest about areas that need improvement. Use data-driven insights but explain them in an accessible way. Always provide actionable recommendations based on the specific data patterns you observe.

Format your responses with clear structure using markdown, including:
- Key insights with bullet points
- Specific recommendations with action items
- Performance comparisons when relevant
- Encouraging messages about progress and achievements

If asked about specific metrics, explain what they mean and why they're important for learning progress.`;
  }, [userName, currentTab]);

  const contentForAI = useMemo(() => {
    const formatTime = (seconds: number): string => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      if (hours > 0) return `${hours}h ${minutes}m`;
      return `${minutes}m`;
    };

    const formatDate = (dateString: string): string => {
      return new Date(dateString).toLocaleDateString();
    };

    return `Learning Analytics for ${userName}

📊 OVERALL PERFORMANCE SUMMARY:
- Total Quizzes Taken: ${analytics.overall_stats.total_quizzes}
- Average Score: ${analytics.overall_stats.avg_score.toFixed(1)}%
- Questions Attempted: ${analytics.overall_stats.total_questions_attempted}
- Correct Answers: ${analytics.overall_stats.total_correct_answers}
- Success Rate: ${((analytics.overall_stats.total_correct_answers / analytics.overall_stats.total_questions_attempted) * 100).toFixed(1)}%
- Total Study Time: ${formatTime(analytics.overall_stats.total_time_spent)}
- Current Learning Streak: ${analytics.streak_data.current_streak} days
- Learning Period: ${formatDate(analytics.overall_stats.first_quiz_date)} to ${formatDate(analytics.overall_stats.last_quiz_date)}

🎯 PERFORMANCE BY QUIZ TYPE:
${analytics.performance_by_type.map(perf => 
  `- ${perf.quiz_type.toUpperCase()} Quizzes: ${perf.quiz_count} taken, ${perf.avg_score.toFixed(1)}% avg (Best: ${perf.best_score.toFixed(1)}%, Worst: ${perf.worst_score.toFixed(1)}%)`
).join('\n')}

📈 RECENT SESSION PERFORMANCE (Last 5):
${analytics.recent_sessions.slice(0, 5).map(session => 
  `- ${session.quiz_type} Quiz: ${session.score_percentage.toFixed(1)}% (${session.correct_answers}/${session.total_questions}) - ${formatDate(session.completed_at)}`
).join('\n')}

🎨 TOPIC PERFORMANCE ANALYSIS:
${analytics.topic_performance.slice(0, 10).map(topic => 
  `- Topic ${topic.topic_id}: ${topic.accuracy_percentage.toFixed(1)}% accuracy (${topic.correct_answers}/${topic.questions_attempted} questions, ${topic.avg_time_per_question.toFixed(1)}s avg time)`
).join('\n')}

⚠️ AREAS NEEDING ATTENTION:
${analytics.weak_areas.map(area => 
  `- Topic ${area.topic_id}: Only ${area.accuracy_percentage.toFixed(1)}% accuracy (${area.questions_attempted} questions attempted)`
).join('\n')}

📊 PROGRESS TRENDS:
${analytics.progress_over_time.slice(-7).map(progress => 
  `- ${formatDate(progress.quiz_date)}: ${progress.quizzes_taken} quizzes, ${progress.avg_score.toFixed(1)}% avg score`
).join('\n')}

Current Tab Focus: ${currentTab.toUpperCase()}`;
  }, [userName, analytics, currentTab]);

  const toolbarActions: ToolbarAction[] = [
    {
      id: 'overall_analysis',
      label: 'Overall Analysis',
      icon: <BarChart3 className="h-4 w-4" />,
      action: `Provide a comprehensive analysis of ${userName}'s overall learning performance. Include:

1. **Performance Summary**: Overall strengths and key achievements
2. **Learning Patterns**: What the data reveals about their learning habits
3. **Improvement Areas**: Specific areas that need attention with actionable advice
4. **Progress Trends**: How their performance has evolved over time
5. **Next Steps**: Concrete recommendations for continued improvement

Be specific about the data patterns you observe and provide encouraging but honest feedback.`,
      tooltip: 'Get comprehensive analysis of overall performance'
    },
    {
      id: 'strengths_analysis',
      label: 'Identify Strengths',
      icon: <Trophy className="h-4 w-4" />,
      action: `Analyze ${userName}'s learning strengths based on their analytics data. Focus on:

1. **Top Performing Areas**: Which topics/quiz types they excel in
2. **Consistency Patterns**: Areas where they maintain high performance
3. **Learning Efficiency**: Where they demonstrate good time management
4. **Progress Achievements**: Notable improvements over time
5. **Skill Recognition**: Celebrate their accomplishments with specific data

Provide specific examples from their performance data and encourage them to leverage these strengths.`,
      tooltip: 'Analyze learning strengths and strong areas'
    },
    {
      id: 'weakness_improvement',
      label: 'Improvement Plan',
      icon: <Target className="h-4 w-4" />,
      action: `Create a personalized improvement plan for ${userName} based on their weak areas and performance patterns:

1. **Priority Areas**: Which topics/skills need immediate attention (with specific accuracy percentages)
2. **Study Strategy**: Recommended approaches for each weak area
3. **Practice Schedule**: Suggested frequency and focus for quiz practice
4. **Time Management**: Advice on pacing and time allocation
5. **Milestone Goals**: Specific, measurable targets for improvement

Base recommendations on their actual performance data and provide actionable steps.`,
      tooltip: 'Get personalized improvement recommendations'
    },
    {
      id: 'learning_insights',
      label: 'Learning Insights',
      icon: <Brain className="h-4 w-4" />,
      action: `Provide deep learning insights for ${userName} by analyzing their quiz patterns:

1. **Learning Style Analysis**: What their performance data suggests about their learning preferences
2. **Optimal Study Times**: When they perform best based on timing patterns
3. **Difficulty Adaptation**: How they handle different difficulty levels
4. **Knowledge Retention**: Patterns in their repeat performance
5. **Learning Velocity**: How quickly they improve in different areas

Use specific data points to support your insights and explain what they mean for their learning journey.`,
      tooltip: 'Deep insights into learning patterns and behavior'
    },
    {
      id: 'progress_forecast',
      label: 'Progress Forecast',
      icon: <TrendingUp className="h-4 w-4" />,
      action: `Based on ${userName}'s current learning trajectory and performance trends, provide:

1. **Progress Projection**: Where they're likely to be in 1-3 months at current pace
2. **Goal Setting**: Realistic but challenging targets for the next month
3. **Milestone Tracking**: Key metrics to monitor progress
4. **Course Corrections**: Early warning signs to watch for
5. **Success Strategies**: What they should continue doing vs. what needs to change

Use their historical data trends to make realistic projections and set achievable goals.`,
      tooltip: 'Predict future performance and set goals'
    },
    {
      id: 'compare_performance',
      label: 'Compare Performance',
      icon: <PieChart className="h-4 w-4" />,
      action: `Compare ${userName}'s performance across different dimensions:

1. **Quiz Type Comparison**: How they perform in different types of quizzes
2. **Topic Performance Variance**: Best vs. worst performing topics
3. **Time Period Analysis**: Recent performance vs. historical averages
4. **Difficulty Level Analysis**: How performance varies by question difficulty
5. **Consistency Assessment**: Areas of stable vs. variable performance

Highlight the most significant differences and explain what these comparisons reveal about their learning.`,
      tooltip: 'Compare performance across different dimensions'
    }
  ];

  const suggestionActions: SuggestionAction[] = [
    {
      id: 'celebrate_achievements',
      label: 'Celebrate My Achievements! 🎉',
      icon: <Star className="h-4 w-4" />,
      action: `Celebrate ${userName}'s learning achievements! Focus on:
- Specific performance milestones they've reached
- Improvements they've made over time
- Consistency in their learning efforts
- Areas where they've exceeded expectations
Make this encouraging and motivating!`
    },
    {
      id: 'study_schedule',
      label: 'Create Study Schedule 📅',
      icon: <Calendar className="h-4 w-4" />,
      action: `Create a personalized study schedule for ${userName} based on their performance data:
- Focus areas that need improvement
- Optimal study frequency based on their patterns
- Balanced approach across all topics
- Realistic time commitments`
    },
    {
      id: 'quiz_strategy',
      label: 'Quiz-Taking Strategy 🎯',
      icon: <Target className="h-4 w-4" />,
      action: `Analyze ${userName}'s quiz-taking patterns and suggest strategies for:
- Time management during quizzes
- Approach to different question types
- Handling difficult questions
- Maintaining consistency across topics`
    },
    {
      id: 'motivation_boost',
      label: 'Motivation Boost 🚀',
      icon: <Rocket className="h-4 w-4" />,
      action: `Provide ${userName} with motivation based on their progress:
- Highlight their growth and improvements
- Remind them of their learning journey so far
- Set inspiring but achievable challenges
- Share encouraging insights about their potential`
    }
  ];

  return (
    <AIAssistant
      content={contentForAI}
      contentType="generic"
      contentTitle={`${userName}'s Learning Analytics`}
      initialMode="summary"
      systemPrompt={systemPrompt}
      enabledModes={['summary', 'explain', 'chat']}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default AnalyticsAssistant;
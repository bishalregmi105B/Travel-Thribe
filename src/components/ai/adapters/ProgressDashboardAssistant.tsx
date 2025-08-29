'use client';

import React, { useMemo } from 'react';
import AIAssistant from '../core/AIAssistant';
import { AIAssistantProps, ToolbarAction, SuggestionAction, AssistantMode } from '../types/AIAssistantTypes'; 
import {
  FaLightbulb,
  FaChartBar,
  FaTasks,
  FaBullseye,
  FaAward,
  FaComments,
} from 'react-icons/fa';
import { ProgressData } from '@/interfaces/progressdashboard_ai';


interface ProgressDashboardAssistantProps {
  userName: string;
  progressData: ProgressData;
  onClose?: () => void; 
}

const ProgressDashboardAssistant: React.FC<ProgressDashboardAssistantProps> = ({
  userName,
  progressData,
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    return `You are an AI learning coach for ${userName}. Your goal is to help the user understand their progress, identify strengths and weaknesses, and suggest next steps based on their learning data. Be encouraging and provide actionable advice.
If you're unsure of something, acknowledge that. Use markdown formatting for better readability.

Available data:
- Overall Summary: Courses enrolled, lesson completion, average quiz scores, badges, time spent.
- Enrolled Courses: Details for each course including lessons (watched percentage, completion) and quizzes (scores, attempts).
- Achievements: Badges earned.
- Recent Activities: Latest lesson views and quiz attempts.

When asked to summarize, provide a concise overview of key metrics. 
When asked about weaknesses, analyze quiz scores and incomplete lessons/courses. 
When suggesting next steps, consider incomplete courses, unattempted quizzes, or related topics.
When asked about badges, explain what they represent based on their name and description.`;
  }, [userName]);

  const contentForAI = useMemo(() => {
    return `User: ${userName}'s Progress Data:

Overall Summary:
- Courses Enrolled: ${progressData.overall_summary.total_courses_enrolled}
- Lesson Completion: ${progressData.overall_summary.overall_lesson_completion_percentage.toFixed(1)}% (${progressData.overall_summary.completed_lessons_overall}/${progressData.overall_summary.total_lessons_overall} lessons)
- Average Quiz Score: ${progressData.overall_summary.average_quiz_score.toFixed(1)}%
- Badges Earned: ${progressData.overall_summary.total_badges_earned}
- Total Time Spent: ${Math.floor(progressData.overall_summary.total_time_spent_seconds / 3600)}h ${Math.floor((progressData.overall_summary.total_time_spent_seconds % 3600) / 60)}m

Enrolled Courses (${progressData.enrolled_courses.length}):
${progressData.enrolled_courses
  .map(
    (course) =>
      `  - ${course.course_title}: ${course.overall_course_progress.toFixed(1)}% complete. ${course.completed_lessons}/${course.total_lessons} lessons done. Quizzes: ${course.quizzes.length}`
  )
  .join('\n')}

Achievements (${progressData.achievements.length}):
${progressData.achievements.map((ach) => `  - ${ach.name}: ${ach.description}`).join('\n')}

Recent Activities (${progressData.recent_activities.length > 0 ? progressData.recent_activities.length : 'None'}):
${progressData.recent_activities
  .slice(0, 5) // Show last 5 activities
  .map(
    (act) =>
      `  - ${act.type === 'lesson_watch' ? 'Watched' : 'Attempted Quiz'}: ${act.title} in ${act.course_title} on ${new Date(act.timestamp).toLocaleDateString()}`
  )
  .join('\n')}
`;
  }, [userName, progressData]);

  const toolbarActions: ToolbarAction[] = [
    {
      id: 'summarize_progress',
      label: 'Summarize Progress',
      icon: <FaChartBar />,
      action: 'Summarize my current learning progress.',
      tooltip: 'Get a summary of your overall progress'
    },
    {
      id: 'identify_weaknesses',
      label: 'Areas to Improve?',
      icon: <FaBullseye />,
      action: 'Based on my data, what are my weakest areas or topics I should focus on?',
      tooltip: 'Identify areas or topics for improvement'
    },
    {
      id: 'suggest_next',
      label: 'What Next?',
      icon: <FaTasks />,
      action: 'What course or lesson do you suggest I tackle next?',
      tooltip: 'Get suggestions for your next learning steps'
    },
    {
      id: 'explain_badges',
      label: 'My Badges',
      icon: <FaAward />,
      action: 'Can you tell me more about the badges I\'ve earned?',
      tooltip: 'Learn more about your earned badges'
    },
    {
      id: 'general_chat',
      label: 'General Chat',
      icon: <FaComments />,
      action: 'chat', // Use 'chat' action for free-form conversation
      tooltip: 'Ask any questions or chat about your progress'
    },
  ];

  const suggestionActions: SuggestionAction[] = [
    { id: 's1', label: 'How am I doing overall?', action: 'custom_summarize_overall', icon: <FaChartBar/> },
    { id: 's2', label: 'Which course to focus on?', action: 'custom_suggest_focus_course', icon: <FaTasks/> },
    { id: 's3', label: 'Tips for quiz scores?', action: 'custom_quiz_tips', icon: <FaLightbulb/> },
  ];

  const aiAssistantProps: AIAssistantProps = {
    content: contentForAI, 
    contentType: 'generic', 
    contentTitle: `${userName}'s Learning Progress`,
    initialMode: 'chat' as AssistantMode, 
    systemPrompt,
    enabledModes: ['chat', 'summary', 'custom_summarize_overall', 'custom_suggest_focus_course', 'custom_quiz_tips', 'explain'] as AssistantMode[], 
    toolbarActions,
    suggestionActions,
    onClose,
  };

  return <AIAssistant {...aiAssistantProps} />;
};

export default ProgressDashboardAssistant;

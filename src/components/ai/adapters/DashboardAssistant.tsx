"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../core/AIAssistant';
import { AIAssistantProps, ToolbarAction, SuggestionAction, AIContentType, AssistantMode } from '../types/AIAssistantTypes';
import { Compass, BarChart2, MessageSquare, Zap, ListChecks } from 'lucide-react';



interface DashboardAssistantProps {
  userName?: string;
  courses?: CourseSummary[];
  videos?: VideoSummary[];
  achievements?: AchievementSummary[];
  onClose?: () => void;
}

const DashboardAssistant: React.FC<DashboardAssistantProps> = ({
  userName = 'Student',
  courses = [],
  videos = [],
  achievements = [],
  onClose,
}) => {
  const systemPrompt = useMemo(() => {
    let prompt = `You are an AI assistant for the main dashboard of Ashlya Academy. You are helping ${userName}.\n`;
    prompt += `Your goal is to help them navigate the dashboard, understand their progress, and suggest next steps in their learning journey.\n\n`;
    
    prompt += `
If you're unsure of something, acknowledge that. Use markdown formatting for better readability.\n\n`;
    
    prompt += `Current Learning Snapshot:\n`;
    prompt += `- Enrolled Courses (${courses.length}): ${courses.map(c => c.title).join(', ') || 'None'}\n`;
    prompt += `- Recent Videos Watched (${videos.length}): ${videos.map(v => v.title).join(', ') || 'None'}\n`;
    prompt += `- Achievements Earned (${achievements.length}): ${achievements.map(a => a.name).join(', ') || 'None'}\n\n`;
    prompt += `You can answer questions about finding sections (profile, courses, specific videos), suggest what to learn next, or summarize progress. Be encouraging and helpful.`;
    return prompt;
  }, [userName, courses, videos, achievements]);

  const contentForAI = useMemo(() => {
    // This content is mostly for context; the system prompt is richer.
    return `User: ${userName}\nCourses: ${courses.length}\nVideos: ${videos.length}\nAchievements: ${achievements.length}`;
  }, [userName, courses, videos, achievements]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'navigate_dashboard',
      label: 'Navigate',
      icon: <Compass className="h-4 w-4" />,
      action: 'chat', 
      tooltip: 'Ask where to find something on the dashboard'
    },
    {
      id: 'suggest_next_step',
      label: 'Suggest Next',
      icon: <Zap className="h-4 w-4" />,
      action: 'chat', // Will rely on prompt to guide suggestion
      tooltip: 'Get a suggestion for what to learn next'
    },
    {
      id: 'summarize_progress',
      label: 'My Progress',
      icon: <BarChart2 className="h-4 w-4" />,
      action: 'summary', 
      tooltip: 'Get a summary of your learning progress'
    },
    {
      id: 'dashboard_chat',
      label: 'General Q&A',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask a general question about the dashboard'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { id: 'where_profile', label: 'Where is my profile?', icon: <Compass className="h-4 w-4" />, action: 'chat' },
    { id: 'what_next', label: 'What should I learn next?', icon: <Zap className="h-4 w-4" />, action: 'chat' },
    { id: 'my_achievements', label: 'Show my achievements', icon: <ListChecks className="h-4 w-4" />, action: 'chat' },
  ], []);

  const enabledModes: AssistantMode[] = ['chat', 'summary']; // 'explain' might not be very relevant here

  return (
    <AIAssistant
      content={contentForAI}
      contentType={'generic' as AIContentType} 
      contentTitle={`Dashboard for ${userName}`}
      initialMode="chat"
      systemPrompt={systemPrompt}
      enabledModes={enabledModes}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default DashboardAssistant;

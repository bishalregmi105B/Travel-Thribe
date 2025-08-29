"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../core/AIAssistant';
import { AIAssistantProps, ToolbarAction, SuggestionAction, AIContentType, AssistantMode } from '../types/AIAssistantTypes';
import { BookOpen, HelpCircle, ListChecks, MessageCircle, FileText, Zap } from 'lucide-react';




interface CourseQA_AssistantProps {
  courseData: CourseData | null;
  onClose?: () => void;
}

const CourseQA_Assistant: React.FC<CourseQA_AssistantProps> = ({ courseData, onClose }) => {
  const courseTitle = courseData?.title || 'this course';

  const systemPrompt = useMemo(() => {
    let prompt = `You are an AI assistant for a course titled "${courseTitle}". Your role is to answer student questions about the course content, curriculum, resources, quizzes, and schedule.
Provide clear, concise, and helpful answers. If a question is outside the scope of the course material, politely indicate that.
If you're unsure of something, acknowledge that. Use markdown formatting for better readability.
Key information about the course:`;
    if (courseData?.topics?.length) {
      prompt += `\n- Topics: ${courseData.topics.map(t => t.title).join(', ')}`;
    }
    if (courseData?.videos?.length) {
      prompt += `\n- Videos: ${courseData.videos.map(v => v.title).join(', ')}`;
    }
    if (courseData?.resources?.length) {
      prompt += `\n- Resources: ${courseData.resources.map(r => r.title).join(', ')}`;
    }
    if (courseData?.quizzes?.length) {
      prompt += `\n- Quizzes cover topics like: ${courseData.quizzes.map(q => q.topic_title).join(', ')}`;
    }
    if (courseData?.events?.length) {
      prompt += `\n- Upcoming/Past Events: ${courseData.events.map(e => `${e.title} (on ${new Date(e.date).toLocaleDateString()})`).join(', ')}`;
    }
    prompt += `\nUse this information to answer questions accurately.`;
    return prompt;
  }, [courseData, courseTitle]);

  const contentForAI = useMemo(() => {
    // Construct a string summary of course content for the AI
    let summary = `Course: ${courseTitle}\n`;
    summary += `Description: (Course description would go here if available in courseData)\n`;
    if (courseData?.topics) {
      summary += `Topics covered: ${courseData.topics.map(t => `${t.title}${t.description ? ` (${t.description.substring(0,50)}...)` : ''}`).join('; ')}\n`;
    }
    if (courseData?.videos) {
      summary += `Includes videos like: ${courseData.videos.map(v => `${v.title}${v.description ? ` (${v.description.substring(0,50)}...)` : ''}`).join('; ')}\n`;
    }
    if (courseData?.events?.length) {
      summary += `Events: ${courseData.events.map(e => `${e.title} (Date: ${new Date(e.date).toLocaleDateString()})${e.description ? ` - ${e.description.substring(0,50)}...` : ''}`).join('; ')}\n`;
    }
    // Add more details as needed
    return summary;
  }, [courseData, courseTitle]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'ask_curriculum',
      label: 'Curriculum Qs',
      icon: <BookOpen className="h-4 w-4" />,
      action: 'custom_curriculum_query', // Custom action
      tooltip: 'Ask about topics, videos, or course structure'
    },
    {
      id: 'ask_resources',
      label: 'Resource Qs',
      icon: <FileText className="h-4 w-4" />,
      action: 'custom_resource_query', // Custom action
      tooltip: 'Ask about downloadable materials or links'
    },
    {
      id: 'ask_quizzes',
      label: 'Quiz Qs',
      icon: <ListChecks className="h-4 w-4" />,
      action: 'custom_quiz_query', // Custom action
      tooltip: 'Ask about quizzes, topics covered, or preparation'
    },
    {
      id: 'ask_events',
      label: 'Event Qs',
      icon: <Zap className="h-4 w-4" />, // Using Zap icon for events, can be changed
      action: 'custom_event_query', // Custom action, will behave like chat if not handled
      tooltip: 'Ask about course events, schedules, or speakers'
    },
    {
      id: 'general_chat',
      label: 'General Chat',
      icon: <MessageCircle className="h-4 w-4" />,
      action: 'chat',
      tooltip: `Chat generally about ${courseTitle}`
    }
  ], [courseTitle]);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { id: 'what_is_topic_x', label: 'What is [topic name] about?', icon: <HelpCircle className="h-4 w-4" />, action: 'explain' },
    { id: 'find_resource_y', label: 'Where can I find resource for [subject]?', icon: <HelpCircle className="h-4 w-4" />, action: 'explain' },
    { id: 'quiz_details_z', label: 'Tell me more about the quiz on [topic]', icon: <HelpCircle className="h-4 w-4" />, action: 'explain' },
    { id: 'event_info_x', label: 'What is the event [event name] about?', icon: <HelpCircle className="h-4 w-4" />, action: 'explain' },
  ], []);

  const enabledModes: AssistantMode[] = ['chat', 'explain'];
  // Add custom modes if AIAssistant is extended to support them for custom_..._query actions

  return (
    <AIAssistant
      content={contentForAI}
      contentType={'course' as AIContentType}
      contentTitle={`Q&A: ${courseTitle}`}
      initialMode="chat"
      systemPrompt={systemPrompt}
      enabledModes={enabledModes}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default CourseQA_Assistant;

"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../core/AIAssistant';
import {  ToolbarAction, SuggestionAction, AIContentType, AssistantMode } from '../types/AIAssistantTypes';
import {  HelpCircle, MessageSquare, BookOpen, ListChecks } from 'lucide-react';

interface VideoData {
  id: string;
  title: string;
  description?: string;
  short_description?: string;
}

interface VideoPlayerAssistantProps {
  videoData: VideoData | null;
  onClose?: () => void;
}

const VideoPlayerAssistant: React.FC<VideoPlayerAssistantProps> = ({ videoData, onClose }) => {
  const videoTitle = videoData?.title || 'this video';
  const videoDescription = videoData?.description || videoData?.short_description || 'No detailed description available.';

  const systemPrompt = useMemo(() => {
    let prompt = `You are an AI assistant helping a student with a video titled "${videoTitle}". `; 
    prompt += `The video's description is: "${videoDescription.substring(0, 300)}...".\n`;
    prompt += `If you're unsure of something, acknowledge that. Use markdown formatting for better readability. Your role is to answer questions, explain concepts mentioned in the video (based on its title and description), and help the student understand the video's content better. `;
    prompt += `If a question seems to require watching the video, politely state that you can only assist based on the provided text information (title and description).`;
    
    
    return prompt;
  }, [videoTitle, videoDescription]);

  const contentForAI = useMemo(() => {
    return `Video Title: ${videoTitle}\nDescription: ${videoDescription}`;
  }, [videoTitle, videoDescription]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'explain_video_concept',
      label: 'Explain Concept',
      icon: <HelpCircle className="h-4 w-4" />,
      action: 'explain', 
      tooltip: 'Ask for an explanation of a concept from this video'
    },
    {
      id: 'summarize_video_desc',
      label: 'Summarize Video',
      icon: <BookOpen className="h-4 w-4" />,
      action: 'summary', 
      tooltip: 'Summarize the video based on its description'
    },
    {
      id: 'ask_about_video',
      label: 'Ask Question',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Ask a specific question about this video'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    { id: 'key_takeaways_video', label: 'What are the key takeaways?', icon: <ListChecks className="h-4 w-4" />, action: 'summary' },
    { id: 'explain_concept_X_video', label: 'Explain [concept] from the video.', icon: <HelpCircle className="h-4 w-4" />, action: 'explain' },
  ], []);

  const enabledModes: AssistantMode[] = ['chat', 'explain', 'summary'];

  return (
    <AIAssistant
      content={contentForAI}
      contentType={'lesson' as AIContentType} 
      contentTitle={`Video: ${videoTitle}`}
      initialMode="chat"
      systemPrompt={systemPrompt}
      enabledModes={enabledModes}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default VideoPlayerAssistant;

"use client";

import React, { useMemo } from 'react';
import { BlogPost, PostCategoryDetail } from '@/app/blogs/blogData'; 
import AIAssistant from '../core/AIAssistant';
import {  ToolbarAction, SuggestionAction } from '../types/AIAssistantTypes'; 
import { Info, BookOpen, PencilRuler, Zap, MessageCircle, Sparkles, FileText } from 'lucide-react';

// Blog post ko data pass garne props ko interface
interface BlogAssistantProps {
  blogPost: BlogPost;
  onClose?: () => void; 
}

// Blog post ko content lai handle garne AI assistant component
const BlogAssistant: React.FC<BlogAssistantProps> = ({ blogPost, onClose }) => {
  const blogContent = blogPost?.content || '';

  // Category name extract garne - yadi category object ho bhane type check garera name nikalne
  const categoryName = useMemo(() => {
    if (!blogPost.category) return 'Uncategorized';
    if (typeof blogPost.category === 'string') return blogPost.category; 
    return (blogPost.category as PostCategoryDetail).name || 'Uncategorized';
  }, [blogPost.category]);

  // AI lai dine system prompt create garne - blog ko title, category ra tags include garne
  const systemPrompt = useMemo(() => {
    const prompt = `You are an AI writing assistant helping with a blog post titled "${blogPost.title}". 
Provide concise, accurate information, analysis, or suggestions related to this blog post. 
If you're unsure of something, acknowledge that. Use markdown formatting for better readability.
This blog post is in the category: ${categoryName}.
Tags: ${blogPost.tags?.join(', ') || 'None'}.

`;
    return prompt;
  }, [blogPost.title, blogPost.tags, categoryName]);

  // Blog assistant ko toolbar ma dekhine actions haru define garne
  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'summarize',
      label: 'Summarize',
      icon: <BookOpen className="h-4 w-4" />,
      action: 'summarize',
      tooltip: 'Summarize this blog post'
    },
    {
      id: 'explain_concepts',
      label: 'Explain Concepts',
      icon: <Info className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Explain key concepts in this post'
    },
    {
      id: 'suggest_improvements',
      label: 'Suggest Improvements',
      icon: <PencilRuler className="h-4 w-4" />,
      action: 'custom_improve',
      tooltip: 'Suggest improvements for this post (e.g., clarity, engagement)'
    },
    {
      id: 'related_topics',
      label: 'Related Topics',
      icon: <Zap className="h-4 w-4" />,
      action: 'related',
      tooltip: 'Find related topics or further reading'
    },
    {
      id: 'chat_about_post',
      label: 'Chat About Post',
      icon: <MessageCircle className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Chat about this blog post'
    }
  ], []);

  // Text select garda dekhine suggestion action haru define garne
  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    {
      id: 'explain_selection',
      label: 'Explain this selection',
      icon: <Info className="h-4 w-4" />,
      action: 'explain'
    },
    {
      id: 'summarize_selection',
      label: 'Summarize this selection',
      icon: <BookOpen className="h-4 w-4" />,
      action: 'summarize'
    },
    {
      id: 'elaborate_selection',
      label: 'Elaborate on this',
      icon: <FileText className="h-4 w-4" />,
      action: 'expand' // Expand action lai elaborate ko lagi use gareko
    },
    {
      id: 'discuss_selection',
      label: 'Discuss this selection',
      icon: <MessageCircle className="h-4 w-4" />,
      action: 'chat'
    }
  ], []);

  // AIAssistant component render garne sabai props haru sanga
  return (
    <AIAssistant
      content={blogContent}
      contentType="article"
      contentTitle={blogPost.title}
      initialMode="summary" 
      systemPrompt={systemPrompt}
      enabledModes={['summary', 'explain', 'chat', 'expand']} 
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default BlogAssistant;

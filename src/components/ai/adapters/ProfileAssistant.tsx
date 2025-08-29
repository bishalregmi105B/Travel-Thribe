"use client";

import React, { useMemo } from 'react';
import AIAssistant from '../core/AIAssistant';
import { ToolbarAction, SuggestionAction, AIContentType, AssistantMode } from '../types/AIAssistantTypes';
import { Info, Edit3, CheckSquare, MessageCircle } from 'lucide-react';   


interface ProfileAssistantProps {
  profileData: UserProfileData | null; 
  formData: ProfileFormData; 
  isEditing: boolean; 
  onClose?: () => void;
}

const ProfileAssistant: React.FC<ProfileAssistantProps> = ({ profileData, formData, isEditing, onClose }) => {
  const currentName = formData.fullname || profileData?.fullname || profileData?.username || 'User';
  const currentPhone = formData.phone || profileData?.phone || 'not provided';

  const systemPrompt = useMemo(() => {
    let prompt = `You are an AI assistant helping "${currentName}" manage and improve their user profile.`;
    if (isEditing) {
      prompt += ` They are currently editing their profile. Focus on providing actionable suggestions for the fields they are editing (Fullname: "${formData.fullname}", Phone: "${formData.phone}").`;
    } else {
      prompt += ` Provide an overview, suggest improvements, or help with tasks related to their profile information (Fullname: "${currentName}", Email: "${profileData?.email}", Phone: "${currentPhone}").`;
    }
    prompt += ` Be encouraging and professional. If you're unsure of something, acknowledge that. Use markdown formatting for better readability.`;

    
    return prompt;
  }, [profileData, formData, isEditing, currentName, currentPhone]);

  const contentForAI = useMemo(() => {
    return `Current Profile Information:\nName: ${formData.fullname}\nPhone: ${formData.phone}${profileData?.bio ? `\nBio: ${profileData.bio}` : ''}`;
  }, [formData, profileData]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => {
    const actions: ToolbarAction[] = [
      {
        id: 'review_profile',
        label: 'Review Profile',
        icon: <CheckSquare className="h-4 w-4" />,
        action: 'custom_review', 
        tooltip: 'Get AI feedback on your current profile details'
      },
      {
        id: 'chat_profile',
        label: 'Chat About Profile',
        icon: <MessageCircle className="h-4 w-4" />,
        action: 'chat',
        tooltip: 'Ask questions or discuss your profile'
      }
    ];

    if (isEditing) {
      actions.unshift({
        id: 'suggest_improvements_form',
        label: 'Improve Form Data',
        icon: <Edit3 className="h-4 w-4" />,
        action: 'custom_improve_form', 
        tooltip: 'Get suggestions for the fields you are currently editing'
      });
    }
    return actions;
  }, [isEditing]);

  const suggestionActions = useMemo<SuggestionAction[]>(() => [
    {
      id: 'explain_importance_fullname',
      label: 'Why is a good fullname important?',
      icon: <Info className="h-4 w-4" />,
      action: 'explain' 
    },
    {
      id: 'tips_for_phone',
      label: 'Tips for adding a phone number',
      icon: <Info className="h-4 w-4" />,
      action: 'explain'
    }
  ], []);

  const enabledModes: AssistantMode[] = ['chat', 'explain']; 

  return (
    <AIAssistant
      content={contentForAI} 
      contentType={'generic' as AIContentType} 
      contentTitle={`Profile: ${currentName}`}
      initialMode="chat" 
      systemPrompt={systemPrompt}
      enabledModes={enabledModes}
      toolbarActions={toolbarActions}
      suggestionActions={suggestionActions}
      onClose={onClose}
    />
  );
};

export default ProfileAssistant;

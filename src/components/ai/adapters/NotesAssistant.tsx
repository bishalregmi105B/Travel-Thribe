"use client";

import React, { useMemo } from 'react';
import AIAssistant  from '../core/AIAssistant';
import { 
  BookOpen, 
  Lightbulb, 
  Brain, 
  Layers, 
  HelpCircle, 
  FileText, 
  MessageSquare, 
  Target,
  Clock,
  TrendingUp,
  BookmarkIcon,
  Search,
  Zap
} from 'lucide-react';
import { AssistantMode, AIAssistantProps, ToolbarAction, SuggestionAction } from '../types/AIAssistantTypes';

interface NotesData {
  id?: number;
  topic_id?: number;
  topic_title?: string;
  course_title?: string;
  content?: string;
  markdown_format?: boolean;
  difficulty?: string;
  reading_time?: number;
  word_count?: number;
  key_concepts?: string[];
  highlights?: any[];
  progress?: {
    notes_completed?: boolean;
    audio_progress?: number;
  };
}

interface NotesAssistantProps {
  notesData: NotesData;
  onClose: () => void;
}

const NotesAssistant: React.FC<NotesAssistantProps> = ({ notesData, onClose }) => {
  const topicTitle = notesData?.topic_title || 'these notes';
  const courseTitle = notesData?.course_title || 'this course';
  const content = notesData?.content || '';
  const difficulty = notesData?.difficulty || 'intermediate';
  const readingTime = notesData?.reading_time || 0;
  const wordCount = notesData?.word_count || 0;
  const keyConcepts = notesData?.key_concepts || [];
  const isCompleted = notesData?.progress?.notes_completed || false;

  const systemPrompt = useMemo(() => {
    let prompt = `You are an AI learning assistant helping a student study "${topicTitle}" from "${courseTitle}". `;
    
    if (content) {
      prompt += `The notes content is: "${content.substring(0, 1000)}${content.length > 1000 ? '...' : ''}".\n\n`;
    }
    
    if (difficulty) {
      prompt += `The difficulty level is: ${difficulty}. `;
    }
    
    if (readingTime) {
      prompt += `Estimated reading time: ${readingTime} minutes. `;
    }
    
    if (keyConcepts.length > 0) {
      prompt += `Key concepts covered: ${keyConcepts.slice(0, 5).join(', ')}. `;
    }
    
    prompt += `\n\nYour role is to help the student understand the material better through:
    - Explaining difficult concepts in simpler terms
    - Providing additional context and examples
    - Creating study questions and scenarios
    - Suggesting learning strategies
    - Breaking down complex topics into digestible parts
    - Connecting concepts to real-world applications
    
    Always be encouraging and adapt your explanations to the student's level. Use markdown formatting for better readability, especially for mathematical expressions and code. If you're unsure about something specific to the content, acknowledge that and guide the student to verify information.`;
    
    return prompt;
  }, [topicTitle, courseTitle, content, difficulty, readingTime, keyConcepts]);

  const contentForAI = useMemo(() => {
    let aiContent = `Topic: ${topicTitle}\nCourse: ${courseTitle}\n`;
    
    if (difficulty) {
      aiContent += `Difficulty: ${difficulty}\n`;
    }
    
    if (readingTime) {
      aiContent += `Reading Time: ${readingTime} minutes\n`;
    }
    
    if (wordCount) {
      aiContent += `Word Count: ${wordCount}\n`;
    }
    
    if (keyConcepts.length > 0) {
      aiContent += `Key Concepts: ${keyConcepts.join(', ')}\n`;
    }
    
    if (isCompleted) {
      aiContent += `Status: Completed\n`;
    }
    
    if (content) {
      aiContent += `\nContent:\n${content}`;
    }
    
    return aiContent;
  }, [topicTitle, courseTitle, difficulty, readingTime, wordCount, keyConcepts, isCompleted, content]);

  const toolbarActions = useMemo<ToolbarAction[]>(() => [
    {
      id: 'explain_concept',
      label: 'Explain Concept',
      icon: <Lightbulb className="h-4 w-4" />,
      action: 'explain',
      tooltip: 'Get detailed explanations of concepts in these notes'
    },
    {
      id: 'create_summary',
      label: 'Summarize',
      icon: <FileText className="h-4 w-4" />,
      action: 'summary',
      tooltip: 'Create a concise summary of the main points'
    },
    {
      id: 'study_questions',
      label: 'Study Questions',
      icon: <HelpCircle className="h-4 w-4" />,
      action: 'quiz',
      tooltip: 'Generate practice questions based on the content'
    },
    {
      id: 'simplify_content',
      label: 'Simplify',
      icon: <Brain className="h-4 w-4" />,
      action: 'simplify',
      tooltip: 'Break down complex concepts into simpler explanations'
    },
    {
      id: 'expand_topic',
      label: 'Learn More',
      icon: <TrendingUp className="h-4 w-4" />,
      action: 'expand',
      tooltip: 'Get additional information and real-world examples'
    },
    {
      id: 'study_tips',
      label: 'Study Tips',
      icon: <Target className="h-4 w-4" />,
      action: 'study_tips',
      tooltip: 'Get personalized study strategies for this topic'
    },
    {
      id: 'chat_about_notes',
      label: 'Ask Questions',
      icon: <MessageSquare className="h-4 w-4" />,
      action: 'chat',
      tooltip: 'Have a conversation about the notes content'
    }
  ], []);

  const suggestionActions = useMemo<SuggestionAction[]>(() => {
    const suggestions: SuggestionAction[] = [
      { 
        id: 's1', 
        label: 'What are the key takeaways?', 
        action: 'custom_key_takeaways', 
        icon: <BookOpen className="h-4 w-4" /> 
      },
      { 
        id: 's2', 
        label: 'Test my understanding', 
        action: 'quiz', 
        icon: <Brain className="h-4 w-4" /> 
      },
      { 
        id: 's3', 
        label: 'How does this connect to other topics?', 
        action: 'custom_connections', 
        icon: <Layers className="h-4 w-4" /> 
      }
    ];

    // Add difficulty-specific suggestions
    if (difficulty === 'advanced') {
      suggestions.push({
        id: 's4',
        label: 'Simplify the complex parts',
        action: 'simplify',
        icon: <Lightbulb className="h-4 w-4" />
      });
    } else if (difficulty === 'beginner') {
      suggestions.push({
        id: 's4',
        label: 'Show me advanced applications',
        action: 'expand',
        icon: <TrendingUp className="h-4 w-4" />
      });
    }

    // Add content-specific suggestions
    if (keyConcepts.length > 0) {
      suggestions.push({
        id: 's5',
        label: `Explain: ${keyConcepts[0]}`,
        action: `explain_concept_${keyConcepts[0]}`,
        icon: <HelpCircle className="h-4 w-4" />
      });
    }

    if (!isCompleted) {
      suggestions.push({
        id: 's6',
        label: 'Best way to study this?',
        action: 'study_tips',
        icon: <Target className="h-4 w-4" />
      });
    }

    return suggestions.slice(0, 6); // Limit to 6 suggestions
  }, [difficulty, keyConcepts, isCompleted]);

  const aiAssistantProps: AIAssistantProps = {
    content: contentForAI,
    contentType: 'notes',
    contentTitle: `${topicTitle} - Study Assistant`,
    initialMode: 'chat' as AssistantMode,
    systemPrompt,
    enabledModes: [
      'chat', 
      'summary', 
      'explain', 
      'quiz', 
      'expand', 
      'simplify',
      'study_tips',
      'custom_key_takeaways',
      'custom_connections'
    ] as AssistantMode[],
    toolbarActions,
    suggestionActions,
    onClose,
    // @ts-expect-error: customModeHandlers is an extension for custom assistant modes
    customModeHandlers: {
      'study_tips': async (content: string) => {
        return `Based on the content about "${topicTitle}", here are personalized study strategies:

## 📚 Recommended Study Approach

### For ${difficulty} level content:
${difficulty === 'beginner' ? 
  '- Start with basic concepts and build up gradually\n- Use visual aids and simple examples\n- Practice with easy exercises first' :
  difficulty === 'intermediate' ?
  '- Connect new concepts to what you already know\n- Use active recall and spaced repetition\n- Try explaining concepts to others' :
  '- Break down complex ideas into smaller components\n- Use multiple sources for deeper understanding\n- Apply concepts to real-world scenarios'
}

### Time Management:
- Estimated study time: ${readingTime + 10} minutes for active study
- Review schedule: Review after 1 day, 3 days, and 1 week
- Practice sessions: 15-20 minutes of active recall

### Study Techniques:
1. **Active Reading**: Take notes while reading
2. **Concept Mapping**: Connect related ideas visually  
3. **Self-Testing**: Quiz yourself regularly
4. **Elaboration**: Explain concepts in your own words

${keyConcepts.length > 0 ? `### Focus Areas:\n${keyConcepts.slice(0, 3).map(concept => `- ${concept}`).join('\n')}` : ''}

Would you like me to create specific practice questions or explain any particular concept in more detail?`;
      },
      
      'custom_key_takeaways': async (content: string) => {
        return `# 🎯 Key Takeaways from "${topicTitle}"

## Main Concepts:
${keyConcepts.length > 0 ? 
  keyConcepts.slice(0, 5).map((concept, index) => `${index + 1}. **${concept}**`).join('\n') :
  'Based on the content, I can help identify the main concepts when you ask specific questions.'
}

## Essential Points to Remember:
- This topic is at ${difficulty} level
- Estimated study time: ${readingTime} minutes for initial reading
- ${isCompleted ? '✅ You have completed this topic' : '📖 This topic is pending completion'}

## Next Steps:
${isCompleted ? 
  '- Review the material to reinforce learning\n- Connect concepts to other topics\n- Apply knowledge through practice' :
  '- Complete the initial reading\n- Take notes on key concepts\n- Test your understanding with questions'
}

What specific aspect would you like me to elaborate on?`;
      },
      
      'custom_connections': async (content: string) => {
        return `# 🔗 How "${topicTitle}" Connects to Other Topics

## Within ${courseTitle}:
This topic likely connects to other concepts in your course through:
- **Foundational concepts** that this topic builds upon
- **Advanced applications** that use these principles
- **Related methodologies** and approaches

## Broader Connections:
- **Real-world applications**: Where you might encounter these concepts
- **Interdisciplinary links**: How this relates to other fields
- **Practical implications**: Why this knowledge matters

## Study Strategy:
1. **Map Prerequisites**: What should you know before this?
2. **Identify Applications**: Where is this used next?
3. **Find Patterns**: How does this fit the bigger picture?

${keyConcepts.length > 0 ? 
  `## Key Concepts to Connect:\n${keyConcepts.slice(0, 3).map(concept => 
    `- **${concept}**: Ask me how this relates to other topics`).join('\n')}` : ''
}

Would you like me to help you explore specific connections or explain how a particular concept fits into the broader context?`;
      }
    }
  };

  return <AIAssistant {...aiAssistantProps} />;
};

export default NotesAssistant; 
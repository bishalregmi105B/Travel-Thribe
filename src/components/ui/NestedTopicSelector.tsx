"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, BookOpen, Layers } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

interface Topic {
  topic_id?: number;
  topic_title?: string;
  id?: number;
  title?: string;
  question_count?: number;
  parent_topic_id?: number;
  level?: number;
  full_path?: string;
  children?: Topic[];
}

interface NestedTopicSelectorProps {
  topics: Topic[];
  selectedTopics: number[];
  onTopicToggle: (topicId: number, isSelected: boolean) => void;
  maxSelections?: number;
  showQuestionCount?: boolean;
  collapsible?: boolean;
}

const NestedTopicSelector: React.FC<NestedTopicSelectorProps> = ({
  topics,
  selectedTopics,
  onTopicToggle,
  maxSelections,
  showQuestionCount = true,
  collapsible = true
}) => {
  const [expandedTopics, setExpandedTopics] = useState<Set<number>>(new Set());

  const toggleExpanded = (topicId: number) => {
    if (!collapsible) return;
    
    const newExpanded = new Set(expandedTopics);
    if (newExpanded.has(topicId)) {
      newExpanded.delete(topicId);
    } else {
      newExpanded.add(topicId);
    }
    setExpandedTopics(newExpanded);
  };

  // Helper function to get topic ID regardless of field naming convention
  const getTopicId = (topic: Topic): number => {
    return topic.topic_id || topic.id || 0;
  };

  // Helper function to get topic title regardless of field naming convention
  const getTopicTitle = (topic: Topic): string => {
    return topic.topic_title || topic.title || 'Untitled Topic';
  };

  // Calculate total questions for a topic including all its descendants
  const getTotalQuestionCount = (topic: Topic): number => {
    let total = topic.question_count || 0;
    
    if (topic.children && topic.children.length > 0) {
      total += topic.children.reduce((sum, child) => sum + getTotalQuestionCount(child), 0);
    }
    
    return total;
  };

  // Get direct question count (excluding children)
  const getDirectQuestionCount = (topic: Topic): number => {
    return topic.question_count || 0;
  };

  const isTopicSelected = (topicId: number) => selectedTopics.includes(topicId);

  // Check if a topic has some (but not all) children selected
  const getTopicSelectionState = (topic: Topic): 'selected' | 'indeterminate' | 'unselected' => {
    const topicId = getTopicId(topic);
    const isDirectlySelected = selectedTopics.includes(topicId);
    
    if (!topic.children || topic.children.length === 0) {
      return isDirectlySelected ? 'selected' : 'unselected';
    }
    
    const childStates = topic.children.map(child => getTopicSelectionState(child));
    const selectedChildren = childStates.filter(state => state === 'selected').length;
    const indeterminateChildren = childStates.filter(state => state === 'indeterminate').length;
    
    if (selectedChildren === topic.children.length && indeterminateChildren === 0) {
      return 'selected';
    } else if (selectedChildren > 0 || indeterminateChildren > 0) {
      return 'indeterminate';
    } else {
      return 'unselected';
    }
  };

  const canSelectMore = !maxSelections || selectedTopics.length < maxSelections;

  // Get all descendant topic IDs for a given topic
  const getAllDescendantIds = (topic: Topic): number[] => {
    const descendants: number[] = [];
    
    if (topic.children && topic.children.length > 0) {
      for (const child of topic.children) {
        const childId = getTopicId(child);
        descendants.push(childId);
        // Recursively get descendants of children
        descendants.push(...getAllDescendantIds(child));
      }
    }
    
    return descendants;
  };

  // Find a topic by ID in the topics tree
  const findTopicById = (topics: Topic[], targetId: number): Topic | null => {
    for (const topic of topics) {
      const topicId = getTopicId(topic);
      if (topicId === targetId) {
        return topic;
      }
      if (topic.children && topic.children.length > 0) {
        const found = findTopicById(topic.children, targetId);
        if (found) return found;
      }
    }
    return null;
  };

  const handleTopicClick = (topicId: number) => {
    const isSelected = isTopicSelected(topicId);
    const topic = findTopicById(topics, topicId);
    
    if (!topic) return;
    
    if (isSelected) {
      // Deselecting: remove this topic and all its descendants
      const descendantIds = getAllDescendantIds(topic);
      const idsToRemove = [topicId, ...descendantIds];
      
      // Call onTopicToggle for each topic being deselected
      idsToRemove.forEach(id => {
        if (isTopicSelected(id)) {
          onTopicToggle(id, false);
        }
      });
    } else if (canSelectMore) {
      // Selecting: add this topic and all its descendants
      const descendantIds = getAllDescendantIds(topic);
      const idsToAdd = [topicId, ...descendantIds];
      
      // Check if we can select all these topics
      const currentlyUnselected = idsToAdd.filter(id => !isTopicSelected(id));
      const wouldExceedLimit = maxSelections && 
        (selectedTopics.length + currentlyUnselected.length) > maxSelections;
      
      if (!wouldExceedLimit) {
        // Call onTopicToggle for each topic being selected
        idsToAdd.forEach(id => {
          if (!isTopicSelected(id)) {
            onTopicToggle(id, true);
          }
        });
      }
    }
  };

  const getIndentLevel = (level: number = 0) => {
    return level * 20; // 20px per level
  };

  const renderTopic = (topic: Topic, depth: number = 0) => {
    const topicId = getTopicId(topic);
    const topicTitle = getTopicTitle(topic);
    const hasChildren = topic.children && topic.children.length > 0;
    const isExpanded = expandedTopics.has(topicId);
    const selectionState = getTopicSelectionState(topic);
    const isSelected = selectionState === 'selected';
    const isIndeterminate = selectionState === 'indeterminate';
    const level = topic.level || depth;

    return (
      <div key={topicId} className="w-full">
        <Card className={`mb-2 transition-all duration-200 ${
          isSelected ? 'ring-2 ring-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 
          isIndeterminate ? 'ring-2 ring-emerald-300 bg-emerald-25 dark:bg-emerald-900/10' :
          'hover:shadow-md'
        }`}>
          <CardContent className="p-3">
            <div 
              className="flex items-center justify-between cursor-pointer"
              style={{ paddingLeft: `${getIndentLevel(level)}px` }}
            >
              <div className="flex items-center space-x-3 flex-1">
                {/* Expand/Collapse Icon */}
                {hasChildren && collapsible && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpanded(topicId);
                    }}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                    )}
                  </button>
                )}
                
                {/* Level Indicator */}
                {level > 0 && (
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: level }, (_, i) => (
                      <div key={i} className="w-1 h-4 bg-gray-300 dark:bg-gray-600 rounded-full" />
                    ))}
                  </div>
                )}

                {/* Checkbox */}
                <Checkbox
                  checked={isSelected || isIndeterminate}
                  onCheckedChange={() => handleTopicClick(topicId)}
                  disabled={!isSelected && !isIndeterminate && !canSelectMore}
                  className={`
                    data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600
                    ${isIndeterminate ? 'bg-emerald-300 border-emerald-500 dark:bg-emerald-700 dark:border-emerald-500' : ''}
                  `}
                />

                {/* Topic Info */}
                <div 
                  className="flex items-center space-x-2 flex-1 cursor-pointer"
                  onClick={() => handleTopicClick(topicId)}
                >
                  <div className={`p-2 rounded-lg ${
                    isSelected ? 'bg-emerald-100 dark:bg-emerald-800' : 
                    isIndeterminate ? 'bg-emerald-50 dark:bg-emerald-900/50' :
                    'bg-gray-100 dark:bg-gray-700'
                  }`}>
                    {level === 0 ? (
                      <BookOpen className={`h-4 w-4 ${
                        isSelected ? 'text-emerald-600 dark:text-emerald-400' : 
                        isIndeterminate ? 'text-emerald-500 dark:text-emerald-500' :
                        'text-gray-600 dark:text-gray-400'
                      }`} />
                    ) : (
                      <Layers className={`h-4 w-4 ${
                        isSelected ? 'text-emerald-600 dark:text-emerald-400' : 
                        isIndeterminate ? 'text-emerald-500 dark:text-emerald-500' :
                        'text-gray-600 dark:text-gray-400'
                      }`} />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-medium truncate ${isSelected ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-900 dark:text-gray-100'}`}>
                      {topicTitle}
                    </h4>
                    {topic.full_path && level > 0 && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {topic.full_path}
                      </p>
                    )}
                  </div>
                  
                  {showQuestionCount && (
                    <div className="flex flex-col items-end space-y-1">
                      {hasChildren ? (
                        <>
                          <Badge 
                            variant={isSelected ? "default" : "secondary"}
                            className={isSelected ? "bg-emerald-600 hover:bg-emerald-700" : ""}
                          >
                            {getTotalQuestionCount(topic)} total
                          </Badge>
                          {getDirectQuestionCount(topic) > 0 && (
                            <Badge 
                              variant="outline"
                              className="text-xs border-gray-300 dark:border-gray-600"
                            >
                              {getDirectQuestionCount(topic)} direct
                            </Badge>
                          )}
                        </>
                      ) : (
                        <Badge 
                          variant={isSelected ? "default" : "secondary"}
                          className={isSelected ? "bg-emerald-600 hover:bg-emerald-700" : ""}
                        >
                          {getDirectQuestionCount(topic)} questions
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Render Children */}
        {hasChildren && (!collapsible || isExpanded) && (
          <div className="ml-4 border-l-2 border-gray-200 dark:border-gray-700 pl-2">
            {topic.children!.map(childTopic => renderTopic(childTopic, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-2">
      {maxSelections && (
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Select up to {maxSelections} topics
          </p>
          <Badge variant="outline">
            {selectedTopics.length} / {maxSelections} selected
          </Badge>
        </div>
      )}
      
      {topics.map(topic => renderTopic(topic))}
      
      {topics.length === 0 && (
        <Card className="p-6 text-center">
          <BookOpen className="h-12 w-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            No topics available
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Topics will appear here once they are added to this course.
          </p>
        </Card>
      )}
    </div>
  );
};

export default NestedTopicSelector;

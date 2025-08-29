/**
 * Utility functions for handling hierarchical topic structures
 * Used across dashboard pages for consistent topic management
 */

import { API } from '@/config';

// Standardized Topic interface
export interface StandardTopic {
  topic_id: number;
  topic_title: string;
  parent_topic_id?: number;
  level?: number;
  full_path?: string;
  question_count?: number;
  children?: StandardTopic[];
  // Additional fields that might exist in different contexts
  id?: number;
  title?: string;
  description?: string;
  has_notes?: boolean;
  audio_count?: number;
  notes_completed?: boolean;
  audio_progress?: number;
}

// Standardized Course interface with hierarchical topics
export interface StandardCourse {
  course_id: number;
  course_title: string;
  thumbnail?: string;
  topics: StandardTopic[];
}

/**
 * Normalize topic field names to ensure consistency
 * Handles different API response formats (topic_id vs id, topic_title vs title)
 */
export const normalizeTopic = (topic: any): StandardTopic => ({
  topic_id: topic.topic_id || topic.id || 0,
  topic_title: topic.topic_title || topic.title || 'Untitled Topic',
  parent_topic_id: topic.parent_topic_id,
  level: topic.level || 0,
  full_path: topic.full_path,
  question_count: topic.question_count || 0,
  children: topic.children ? topic.children.map(normalizeTopic) : [],
  // Preserve additional fields
  id: topic.id,
  title: topic.title,
  description: topic.description,
  has_notes: topic.has_notes,
  audio_count: topic.audio_count,
  notes_completed: topic.notes_completed,
  audio_progress: topic.audio_progress
});

/**
 * Recursively get all topic IDs including nested children
 * Used for bulk operations like selecting all topics in a course
 */
export const getAllTopicIds = (topics: StandardTopic[]): number[] => {
  let allIds: number[] = [];
  topics.forEach(topic => {
    allIds.push(topic.topic_id);
    if (topic.children && topic.children.length > 0) {
      allIds = allIds.concat(getAllTopicIds(topic.children));
    }
  });
  return allIds;
};

/**
 * Find a specific topic in hierarchical structure by ID
 * Returns the topic if found, null otherwise
 */
export const findTopicInHierarchy = (topics: StandardTopic[], topicId: number): StandardTopic | null => {
  for (const topic of topics) {
    if (topic.topic_id === topicId) {
      return topic;
    }
    if (topic.children && topic.children.length > 0) {
      const found = findTopicInHierarchy(topic.children, topicId);
      if (found) return found;
    }
  }
  return null;
};

/**
 * Get topic and all its children IDs
 * Used for filtering content by topic hierarchy
 */
export const getTopicAndChildrenIds = (topicId: number, topics: StandardTopic[]): number[] => {
  const ids = [topicId];
  
  const topic = findTopicInHierarchy(topics, topicId);
  if (topic && topic.children) {
    const getChildIds = (children: StandardTopic[]): number[] => {
      const childIds: number[] = [];
      children.forEach(child => {
        childIds.push(child.topic_id);
        if (child.children && child.children.length > 0) {
          childIds.push(...getChildIds(child.children));
        }
      });
      return childIds;
    };
    ids.push(...getChildIds(topic.children));
  }
  
  return ids;
};

/**
 * Convert flat topic list to hierarchical structure
 * Used when APIs return flat topic arrays that need to be organized
 */
export const buildTopicHierarchy = (flatTopics: any[]): StandardTopic[] => {
  const normalizedTopics = flatTopics.map(normalizeTopic);
  const topicMap = new Map<number, StandardTopic>();
  const rootTopics: StandardTopic[] = [];

  // First pass: create all topic objects
  normalizedTopics.forEach(topic => {
    topicMap.set(topic.topic_id, { ...topic, children: [] });
  });

  // Second pass: build parent-child relationships
  normalizedTopics.forEach(topic => {
    const mappedTopic = topicMap.get(topic.topic_id);
    if (!mappedTopic) return;

    if (topic.parent_topic_id && topicMap.has(topic.parent_topic_id)) {
      const parent = topicMap.get(topic.parent_topic_id);
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(mappedTopic);
      }
    } else {
      rootTopics.push(mappedTopic);
    }
  });

  // Sort topics by level and order_sequence if available
  const sortTopics = (topics: StandardTopic[]) => {
    topics.sort((a, b) => {
      const levelA = a.level || 0;
      const levelB = b.level || 0;
      if (levelA !== levelB) return levelA - levelB;
      
      // If no order_sequence, sort by title
      return a.topic_title.localeCompare(b.topic_title);
    });
    
    topics.forEach(topic => {
      if (topic.children && topic.children.length > 0) {
        sortTopics(topic.children);
      }
    });
  };

  sortTopics(rootTopics);
  return rootTopics;
};

/**
 * Fetch hierarchical course topics using the standardized API
 * Returns normalized course and topic data
 */
export const fetchCourseTopics = async (userId: string): Promise<StandardCourse[]> => {
  try {
    // This endpoint may not exist in apiClient, use direct fetch
    const response = await fetch(`${API.BASE_URL}/api/course-topics?user_id=${userId}`);
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch course topics');
    }

    return data.data.courses.map((course: any): StandardCourse => ({
      course_id: course.course_id,
      course_title: course.course_title,
      thumbnail: course.thumbnail,
      topics: course.topics ? course.topics.map(normalizeTopic) : []
    }));
  } catch (error) {
    console.error('Error fetching course topics:', error);
    throw error;
  }
};

/**
 * Fetch topics for a specific course using course_inside API
 * Fallback method that normalizes the response to hierarchical structure
 */
export const fetchCourseTopicsFromCourseInside = async (
  userId: string, 
  courseId: string
): Promise<StandardTopic[]> => {
  try {
    // This endpoint may not exist in apiClient, use direct fetch
    const response = await fetch(`${API.BASE_URL}course_inside`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        course_id: courseId,
        user_id: userId
      })
    });
    
    const courseData = await response.json();

    const rawTopics = courseData.topics || [];
    
    // If topics are already hierarchical, normalize them
    if (rawTopics.some((topic: any) => topic.children || topic.level > 0)) {
      return rawTopics.map(normalizeTopic);
    }
    
    // If topics are flat, build hierarchy
    return buildTopicHierarchy(rawTopics);
  } catch (error) {
    console.error('Error fetching course topics from course_inside:', error);
    throw error;
  }
};

/**
 * Convert topic data to NestedTopicSelector format
 * Used by components that need specific field naming
 */
export const convertToSelectorFormat = (topics: StandardTopic[]): any[] => {
  return topics.map(topic => ({
    topic_id: topic.topic_id,
    topic_title: topic.topic_title,
    question_count: topic.question_count || 0,
    parent_topic_id: topic.parent_topic_id,
    level: topic.level,
    full_path: topic.full_path,
    children: topic.children ? convertToSelectorFormat(topic.children) : []
  }));
};

/**
 * Get topic count statistics for a course
 * Returns total topics and topics at each level
 */
export const getTopicStats = (topics: StandardTopic[]): {
  total: number;
  byLevel: Record<number, number>;
  withQuestions: number;
} => {
  const stats = {
    total: 0,
    byLevel: {} as Record<number, number>,
    withQuestions: 0
  };

  const countTopics = (topicList: StandardTopic[]) => {
    topicList.forEach(topic => {
      stats.total++;
      
      const level = topic.level || 0;
      stats.byLevel[level] = (stats.byLevel[level] || 0) + 1;
      
      if (topic.question_count && topic.question_count > 0) {
        stats.withQuestions++;
      }
      
      if (topic.children && topic.children.length > 0) {
        countTopics(topic.children);
      }
    });
  };

  countTopics(topics);
  return stats;
};

/**
 * Create a mapping of topic IDs to their full paths
 * Useful for displaying breadcrumbs or navigation
 */
export const createTopicPathMap = (topics: StandardTopic[]): Record<number, string> => {
  const pathMap: Record<number, string> = {};

  const mapPaths = (topicList: StandardTopic[], parentPath = '') => {
    topicList.forEach(topic => {
      const currentPath = parentPath 
        ? `${parentPath} > ${topic.topic_title}`
        : topic.topic_title;
      
      pathMap[topic.topic_id] = currentPath;
      
      if (topic.children && topic.children.length > 0) {
        mapPaths(topic.children, currentPath);
      }
    });
  };

  mapPaths(topics);
  return pathMap;
};

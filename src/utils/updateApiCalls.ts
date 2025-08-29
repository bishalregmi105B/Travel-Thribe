/**
 * Utility functions to help replace old API patterns with SecureApiService
 * This file can be imported and used in components that need API updates
 */

import { apiClient } from '@/lib/api';

/**
 * Helper function to make secure API calls with proper error handling
 * @param endpoint - API endpoint
 * @param params - Query parameters for GET or body data for POST
 * @param method - HTTP method
 * @returns Promise with API response
 */
export async function makeSecureApiCall(
  endpoint: string, 
  params: Record<string, any> = {}, 
  method: 'GET' | 'POST' = 'GET'
) {
  try {
    // For AI-related endpoints, use direct fetch since they may not be in apiClient
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/';
    const url = method === 'GET' 
      ? `${baseUrl}${endpoint.startsWith('/') ? endpoint.slice(1) : endpoint}?${new URLSearchParams(params)}`
      : `${baseUrl}${endpoint.startsWith('/') ? endpoint.slice(1) : endpoint}`;
    
    const config: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    if (method === 'POST') {
      config.body = JSON.stringify(params);
    }
    
    const response = await fetch(url, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }
    
    return data;
  } catch (error) {
    console.error(`API call failed for ${endpoint}:`, error);
    throw error;
  }
}

/**
 * Helper function for quiz-related API calls
 */
export const quizApiHelpers = {
  // Fetch AI models
  fetchAIModels: () => makeSecureApiCall('/api/ai-models'),
  
  // Fetch course topics (hierarchical)
  fetchCourseTopics: (userId: string) => 
    makeSecureApiCall('/api/course-topics', { user_id: userId }),
    
  // Fetch topic hierarchy for a specific course
  fetchTopicHierarchy: (courseId: string) =>
    makeSecureApiCall('/api/topic-hierarchy', { course_id: courseId }),
  
  // Generate random quiz
  generateRandomQuiz: (data: any) => 
    makeSecureApiCall('/api/random-quiz', data, 'POST'),
  
  // Generate AI quiz
  generateAIQuiz: (data: any) => 
    makeSecureApiCall('/api/ai-quiz/generate', data, 'POST'),
  
  // Submit quiz
  submitQuiz: (data: any) => 
    makeSecureApiCall('/api/random-quiz/submit', data, 'POST'),
};

/**
 * Helper function for analytics API calls
 */
export const analyticsApiHelpers = {
  // User progress
  fetchUserProgress: (userId: string, timestamp?: string) =>
    makeSecureApiCall(`/api/analytics/user-progress/${userId}`, { 
      user_id: userId, 
      timestamp 
    }),
  
  // Learning insights  
  fetchLearningInsights: (userId: string, timestamp?: string) =>
    makeSecureApiCall(`/api/analytics/learning-insights/${userId}`, { 
      user_id: userId, 
      timestamp 
    }),
  
  // Leaderboard
  fetchLeaderboard: (filters: any) =>
    makeSecureApiCall('/api/analytics/leaderboard', filters),
  
  // Quiz session details
  fetchQuizSession: (sessionId: string, userId: string) =>
    makeSecureApiCall(`/api/analytics/quiz-session/${sessionId}`, { 
      user_id: userId 
    }),
  
  // User stats
  fetchUserStats: (userId: string) =>
    makeSecureApiCall('/api/analytics/user-stats', { user_id: userId }),
};

/**
 * Helper function for course-related API calls
 */
export const courseApiHelpers = {
  // User courses
  fetchUserCourses: (userId: string) =>
    makeSecureApiCall('/my_courses', { user_id: userId }, 'POST'),
  
  // Course details
  fetchCourseDetails: (courseId: string, userId: string) =>
    makeSecureApiCall('/course_inside', { course_id: courseId, user_id: userId }, 'POST'),
  
  // User videos
  fetchUserVideos: (userId: string, courseId?: string) =>
    makeSecureApiCall('/get_videos', { 
      user_id: userId, 
      course: courseId || 'default',
      course_id: courseId || '1' // Ensure course_id is always provided
    }, 'POST'),
};

/**
 * Helper function for model sets API calls
 */
export const modelSetApiHelpers = {
  // Fetch model sets
  fetchModelSets: (userId: string) =>
    makeSecureApiCall('/api/model-sets', { user_id: userId }),
  
  // Fetch user attempts
  fetchUserAttempts: (modelSetId: number, userId: string) =>
    makeSecureApiCall(`/api/model-sets/${modelSetId}/attempts`, { user_id: userId }),
  
  // Generate model set
  generateModelSet: (modelSetId: number) =>
    makeSecureApiCall(`/api/model-sets/${modelSetId}/generate`, {}, 'POST'),
  
  // Submit model set
  submitModelSet: (data: any) =>
    makeSecureApiCall('/api/model-sets/submit', data, 'POST'),
};

/**
 * Helper function for AI-related API calls
 */
export const aiApiHelpers = {
  // Audio generation
  generateAudio: (data: any) =>
    makeSecureApiCall('/api/audio_generation/generate', data, 'POST'),
  
  // Fetch voices
  fetchVoices: () =>
    makeSecureApiCall('/api/audio_generation/voices'),
  
  // Multi-voice generation
  generateMultiVoice: (data: any) =>
    makeSecureApiCall('/api/audio_generation/multi-voice/generate', data, 'POST'),
  
  // AI chat
  generateAIResponse: (data: any) =>
    makeSecureApiCall('/api/ai/generate', data, 'POST'),
};

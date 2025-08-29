// AI features ko lagi API service
import { API } from '@/config';
import { apiClient } from '@/lib/api';

// Chat ko types
export type ChatRole = 'system' | 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

// Chat Session types for new chat manager
export interface ChatSession {
  id: string;
  user_id: string;
  session_title?: string;
  topic_id?: number;
  content_type: string;
  content_id?: string;
  content_context?: any;
  model_id?: number;
  system_prompt?: string;
  status: 'active' | 'archived' | 'deleted';
  total_messages: number;
  total_cost: number;
  user_satisfaction_score?: number;
  created_at: string;
  last_activity_at: string;
  topic_name?: string;
  model_name?: string;
}

// Message type for new chat manager
export interface StoredChatMessage {
  id: string;
  session_id: string;
  role: ChatRole;
  content: string;
  content_type: string;
  model_used?: string;
  provider_used?: string;
  tokens_used: number;
  response_time: number;
  user_rating?: number;
  is_pinned: boolean;
  is_bookmarked: boolean;
  created_at: string;
  parent_message_id?: string;
}

// Analytics types
export interface ChatAnalytics {
  basic_stats: {
    total_sessions: number;
    active_sessions: number;
    total_messages: number;
    total_cost: number;
    avg_satisfaction: number;
    last_activity: string;
  };
  topic_usage: Array<{
    name: string;
    session_count: number;
    avg_satisfaction: number;
  }>;
  recent_activity: Array<{
    date: string;
    sessions: number;
  }>;
  performance_stats: {
    avg_response_time: number;
    total_tokens_used: number;
    total_estimated_cost: number;
    avg_complexity: number;
  };
  chat_streak: number;
}


// AI service options
export interface AIServiceOptions {
  model?: string;
  provider?: string;
  markdown?: boolean;
  stream?: boolean; // Added stream option
  debug?: boolean;
  retry?: number | { times: number; condition?: (text: string) => boolean };
  language?: string; // e.g., 'en-US', 'ne-NP', 'hi-IN', 'zh-CN'
}

// Default options for all API calls
const DEFAULT_OPTIONS: AIServiceOptions = {
  markdown: true, // Always use markdown by default
  stream: false,  // Default to non-streaming responses
  model: 'gpt-5'
};

// Image generation response
export interface ImageGenerationResponse {
  status: string;
  message: string;
  image_url: string;
}

// Educational context - AI lai educational response dina guide garne
const EDUCATIONAL_CONTEXT = 'You are an educational AI assistant for Ashlya Academy, an online learning platform. ' +
  'Provide accurate, helpful, and educational responses. Focus on explaining concepts clearly with examples when appropriate. ' +
  'For coding questions, provide code snippets with explanations. For mathematical expressions, use proper notation. ' +
  'Always maintain an educational and supportive tone.';

// API endpoint
const API_ENDPOINT = API.BASE_URL;

// Stream events
type StreamEventType = 'start' | 'chunk' | 'complete' | 'error' | 'end';

interface StreamEventData {
  type: StreamEventType;
  content?: string;
  provider?: string;
  model?: string;
}

// Streaming callbacks
interface StreamCallbacks {
  onStart?: () => void;
  onChunk?: (chunk: string) => void;
  onComplete?: (fullResponse: string, metadata?: { provider?: string; model?: string }) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
  systemPrompt?: string;
}

// Regular AI response generate garne
async function callAIBackend(messages: ChatMessage[], options: AIServiceOptions = {}): Promise<string> {
  try {
    // System message check
    const hasSystemMessage = messages.some(msg => msg.role === 'system');
    const formattedMessages = hasSystemMessage ? 
      [...messages] : 
      [{ role: 'system', content: EDUCATIONAL_CONTEXT }, ...messages];
    
    // Merge default options with provided options
    const mergedOptions = { ...DEFAULT_OPTIONS, ...options };
    
    // API payload ready
    const payload = {
      messages: formattedMessages,
      model: mergedOptions.model || 'gpt-5',
      provider: mergedOptions.provider || 'GPT',
      markdown: mergedOptions.markdown !== undefined ? mergedOptions.markdown : true,
      debug: mergedOptions.debug || false,
      retry: mergedOptions.retry || 1,
    stream: mergedOptions.stream !== undefined ? mergedOptions.stream : false,
    language: mergedOptions.language || 'en-US'
    };
    
    // API call to correct endpoint
    const response = await fetch(`${API.BASE_URL}/api/v1/ai/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: formattedMessages,
        model: payload.model,
        language: payload.language,
        stream: payload.stream || false
      })
    });
    
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(`API error: ${data.message || 'Failed to generate AI response'}`);
    }
    
    return data.content || 'No content returned from AI service';
  } catch (error) {
    console.error('Error calling AI service:', error);
    throw new Error('Failed to generate AI response. Please try again later.');
  }
}

// Streaming API call garne function
async function callStreamingAPI(messages: ChatMessage[], callbacks: StreamCallbacks, options: AIServiceOptions = {}): Promise<void> {
  try {
    // System message setup
    const systemContent = callbacks.systemPrompt || EDUCATIONAL_CONTEXT;
    
    const hasSystemMessage = messages.some(msg => msg.role === 'system');
    const formattedMessages = hasSystemMessage ? 
      [...messages] : 
      [{ role: 'system', content: systemContent }, ...messages];
    
    // Merge default options with provided options, but ensure stream is true for this function
    const mergedOptions = { ...DEFAULT_OPTIONS, ...options, stream: true };
    
    // Payload ready
    const payload = {
      messages: formattedMessages,
      model: mergedOptions.model || 'gpt-5',
      provider: mergedOptions.provider || 'GPT',
      markdown: mergedOptions.markdown !== undefined ? mergedOptions.markdown : true,
      debug: mergedOptions.debug || false,
      retry: mergedOptions.retry || 1,
    stream: true, // Always true for streaming API
    language: mergedOptions.language || 'en-US'
    };
    
    // We'll use the /generate-stream endpoint for SSE streaming  
    const response = await fetch(`${API.BASE_URL}/api/v1/ai/generate-stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: formattedMessages,
        model: payload.model,
        language: payload.language,
        stream: true
      }),
    });
    
    if (!response.ok || !response.body) {
      throw new Error(`Stream API error: ${response.statusText}`);
    }
    
    // Set up the event source for streaming
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let completeResponse = '';
    
    // Process the SSE stream
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      // Decode the chunk and add it to our buffer
      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;
      
      // Process complete SSE events from the buffer
      const lines = buffer.split('\n\n');
      buffer = lines.pop() || ''; // Keep the incomplete event in the buffer
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            // Parse the event data
            const eventData = JSON.parse(line.slice(6)) as StreamEventData;
            
            // Handle different event types
            switch (eventData.type) {
              case 'start':
                callbacks.onStart?.();
                break;
              
              case 'chunk':
                if (eventData.content) {
                  completeResponse += eventData.content;
                  callbacks.onChunk?.(eventData.content);
                }
                break;
              
              case 'complete':
                // The 'complete' event contains the final, formatted response
                if (eventData.content) {
                  callbacks.onComplete?.(eventData.content, {
                    provider: eventData.provider,
                    model: eventData.model
                  });
                }
                break;
              
              case 'error':
                if (eventData.content) {
                  callbacks.onError?.(eventData.content);
                }
                break;
              
              case 'end':
                // If end event has content, use it directly as the final response
                if (eventData.content) {
                  callbacks.onComplete?.(formatMarkdownResponse(eventData.content), {
                    provider: eventData.provider || 'unknown',
                    model: eventData.model || options.model || 'gpt-5'
                  });
                } else if (completeResponse) {
                  callbacks.onComplete?.(formatMarkdownResponse(completeResponse), {
                    provider: eventData.provider || 'unknown',
                    model: eventData.model || options.model || 'gpt-5'
                  });
                }
                
                callbacks.onEnd?.();
                return; // End the processing
            }
          } catch (e) {
            console.error('Error parsing SSE event:', e, line);
          }
        }
      }
    }
    
    // If we reach here, the stream ended without an 'end' event
    if (completeResponse) {
      callbacks.onComplete?.(formatMarkdownResponse(completeResponse), {
        provider: 'unknown',
        model: options.model || 'gpt-5'
      });
    }
    callbacks.onEnd?.();
    
  } catch (error) {
    console.error('Error in streaming AI response:', error);
    callbacks.onError?.(error instanceof Error ? error.message : 'Unknown streaming error');
    callbacks.onEnd?.();
  }
}

/**
 * Format response for optimal display with the Markdown editor
 */
export function formatMarkdownResponse(response: string): string {
  if (!response) return "I'm sorry, I couldn't generate a response.";
  
  let formatted = response.trim();
  
  // Ensure code blocks have language specification
  formatted = formatted.replace(/```(?!\w)/g, '```text');
  
  // Format block math equations for proper rendering with KaTeX
  // Using a more compatible approach instead of the 's' flag which requires ES2018+
  const mathBlockRegex = /\$\$(.*?)\$\$/g;
  let match;
  let lastIndex = 0;
  let result = '';
  
  while ((match = mathBlockRegex.exec(formatted)) !== null) {
    // Add everything up to this match
    result += formatted.substring(lastIndex, match.index);
    // Extract the formula and trim it
    const formula = match[1].trim();
    // Add the formatted equation
    result += `$$${formula}$$`;
    // Update lastIndex to continue after this match
    lastIndex = mathBlockRegex.lastIndex;
  }
  
  // Add any remaining content
  if (lastIndex < formatted.length) {
    result += formatted.substring(lastIndex);
  }
  
  formatted = result || formatted;
  
  // Format inline math equations
  formatted = formatted.replace(/\$(.*?)\$/g, (match, formula) => {
    // Skip if it's a currency symbol followed by a number
    if (/\$\d+/.test(match)) return match;
    return `$${formula.trim()}$`;
  });
  
  return formatted;
}

/**
 * Generate an image based on AI response text
 */
export async function generateImageFromText(text: string, options: { model?: string } = {}): Promise<ImageGenerationResponse> {
  try {
    // Call the image generation API using fetch
    const response = await fetch(`${API.BASE_URL}/api/audio_generation/generate-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: text,
        model: options.model || 'flux'
      })
    });
    
    const data = await response.json();
    
    if (data.status !== 'success') {
      throw new Error(`API error: ${data.message || 'Failed to generate image'}`);
    }
    
    // Fix any problematic URLs - if it starts with /media/ or another path without a scheme
    const imageUrl = data.image_url || '';
    
    // Return the data with the image_url
    return {
      status: data.status,
      message: data.message || '',
      image_url: imageUrl // Let the component handle the URL formatting
    };
  } catch (error) {
    console.error('Error generating image:', error);
    throw new Error('Failed to generate image. Please try again later.');
  }
}

/**
 * Function to convert PDF to podcast
 */
export const convertPDFToPodcast = async (
  pdfFile: File, 
  title?: string
) => {
  try {
    // Create form data for the PDF upload
    const formData = new FormData();
    formData.append('pdf_file', pdfFile);
    
    if (title) {
      formData.append('title', title);
    }
    
    // Upload the PDF and generate podcast using fetch
    const response = await fetch(`${API.BASE_URL}/api/audio_generation/pdf_podcast/generate`, {
      method: 'POST',
      body: formData,
    });
    
    const data = await response.json();
    
    if (data.status !== 'success') {
      throw new Error(data.message || 'Upload failed');
    }
    
    return data;
  } catch (error: any) {
    console.error('Error converting PDF to podcast:', error);
    return {
      status: 'error',
      message: error.message || 'Failed to convert PDF to podcast'
    };
  }
};

/**
 * Generate an AI video podcast about a specific subject
 * @returns Job information including job_id to check status
 */
export async function generateVideoPodcast(subject: string, language: string = 'English', userId?: number): Promise<any> {
  try {
    // Prepare the request data
    const requestData: any = {
      subject: subject,
      language: language
    };
    
    // Add user_id if provided
    if (userId) {
      requestData.user_id = userId;
    }
    
    // Call the video generation API using fetch
          const response = await fetch(`${API.BASE_URL}/api/audio_generation/generate-video-podcast`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestData)
    });
    
    const data = await response.json();
    
    if (!data.success && data.status !== 'accepted') {
      throw new Error(`API error: ${data.message || 'Failed to start video generation'}`);
    }
    
    if (data.status === 'accepted') {
      return {
        status: 'accepted',
        message: data.message || 'Video generation started',
        job_id: data.job_id
      };
    } else {
      return {
        status: 'error',
        message: data.message || 'Failed to start video generation'
      };
    }
  } catch (error: any) {
    console.error('Error generating video podcast:', error);
    return {
      status: 'error',
      message: error.message || 'Failed to generate video podcast. Please try again later.'
    };
  }
}

/**
 * Check the status of a video podcast generation job
 */
export async function checkVideoPodcastStatus(jobId: string): Promise<any> {
  try {
    // Add timestamp to prevent caching
    const timestamp = Date.now();
    const response = await fetch(`${API.BASE_URL}/api/audio_generation/job-status/${jobId}?_t=${timestamp}`);
    const raw = await response.json();

    // If backend returned a plain string, treat it as a processing message
    if (typeof raw === 'string') {
      return {
        status: 'processing',
        message: raw,
        progress: 0
      };
    }

    const data: any = raw || {};

    // Normalize fields
    const rawStatus: string = (data.status || data.state || data.job_status || '').toString().toLowerCase();
    const message: string = data.message || data.status_message || '';
    const progress: number =
      typeof data.progress === 'number' ? data.progress : typeof data.percentage === 'number' ? data.percentage : 0;
    const video_url: string | undefined = data.video_url || data.video?.url || data.url || undefined;

    // Special not-found handling
    if (rawStatus === 'error' && message && message.toLowerCase().includes('not found')) {
      return { status: 'error', message: 'Job not found or expired' };
    }

    // Map status to a stable set for the UI
    let status: 'processing' | 'completed' | 'failed' | 'error' = 'processing';
    if (['completed', 'success', 'done', 'finished'].includes(rawStatus)) {
      status = 'completed';
    } else if (['failed', 'error', 'canceled', 'cancelled'].includes(rawStatus)) {
      status = rawStatus === 'error' ? 'error' : 'failed';
    } else if (['pending', 'processing', 'in_progress', 'queued', 'accepted', 'running'].includes(rawStatus)) {
      status = 'processing';
    } else if (data.success === true && video_url) {
      status = 'completed';
    }

    return { status, message, progress, video_url, ...(data.job_id ? { job_id: data.job_id } : {}), ...(!data.status && !data.state ? { _raw: data } : {}) };
  } catch (error: any) {
    console.error('Error checking job status:', error);
    return {
      status: 'error',
      message: error.message || 'Failed to check job status'
    };
  }
}

/**
 * Fetch all videos generated by a specific user
 */
export async function getUserVideos(userId: number, status?: string): Promise<any> {
  try {

    const params = new URLSearchParams();
    params.append('user_id', userId.toString());
    if (status) params.append('status', status);
    
    const response = await fetch(`${API.BASE_URL}/api/audio_generation/user-videos?${params}`);
    const data = await response.json();
    
    
    
    return data;
  } catch (error: any) {
    console.error('Error fetching user videos:', error);
    return {
      status: 'error',
      message: error.message || 'Failed to fetch user videos',
      jobs: []
    };
  }
}

/**
 * Main AI service with educational features
 */
const aiService = {
  /**
   * Get AI-powered completion for a single prompt
   */
  getCompletion: async (prompt: string, options: AIServiceOptions = {}): Promise<string> => {
    try {
      const messages: ChatMessage[] = [
        { role: 'system', content: EDUCATIONAL_CONTEXT },
        { role: 'user', content: prompt }
      ];
      const result = await callAIBackend(messages, options);
      return formatMarkdownResponse(result);
    } catch (error: any) {
      console.error('AI completion error:', error);
      return "I'm sorry, I couldn't process your request at this time.";
    }
  },
  
  /**
   * Get AI-powered completion with streaming for a real-time typing effect
   */
  getCompletionStream: async (prompt: string, callbacks: StreamCallbacks, options: AIServiceOptions = {}): Promise<void> => {
    try {
      const messages: ChatMessage[] = [
        { role: 'system', content: EDUCATIONAL_CONTEXT },
        { role: 'user', content: prompt }
      ];
      await callStreamingAPI(messages, callbacks, options);
    } catch (error: any) {
      console.error('AI streaming completion error:', error);
      callbacks.onError?.("I'm sorry, I couldn't process your streaming request at this time.");
      callbacks.onEnd?.();
    }
  },
  
  /**
   * Get AI-powered chat completion with conversation context
   */
  getChatCompletion: async (messages: ChatMessage[], options: AIServiceOptions = {}): Promise<string> => {
    try {
      const result = await callAIBackend(messages, options);
      return formatMarkdownResponse(result);
    } catch (error: any) {
      console.error('AI chat completion error:', error);
      return "I couldn't generate a response. Please try again later.";
    }
  },
  
  /**
   * Get streaming AI-powered chat completion with real-time typing effect
   */
  getChatCompletionStream: async (messages: ChatMessage[], callbacks: StreamCallbacks, options: AIServiceOptions = {}): Promise<void> => {
    try {
      await callStreamingAPI(messages, callbacks, options);
    } catch (error: any) {
      console.error('AI chat streaming error:', error);
      callbacks.onError?.("I couldn't generate a streaming response. Please try again later.");
      callbacks.onEnd?.();
    }
  },

  /**
   * Generate AI-powered learning suggestions based on user's history and interests
   */
  getLearningRecommendations: async (userInterests: string[], previousCourses: string[]): Promise<string> => {
    try {
      const prompt = `
        Based on the user's interests: ${userInterests.join(', ')} 
        And previous courses: ${previousCourses.join(', ')}
        Recommend 3-5 new courses or learning paths they might enjoy.
        Format your response as a markdown list with course name, difficulty level, and brief description for each recommendation.
      `;
      
      const messages: ChatMessage[] = [
        { role: 'system', content: 'You are an educational advisor specializing in course recommendations.' },
        { role: 'user', content: prompt }
      ];
      const result = await callAIBackend(messages, { markdown: true });
      return formatMarkdownResponse(result);
    } catch (error: any) {
      console.error('Recommendation error:', error);
      return "I couldn't generate recommendations at this time. Please try again later.";
    }
  },

  /**
   * Generate study notes based on a topic
   */
  generateStudyNotes: async (topic: string, detail: 'brief' | 'detailed' | 'comprehensive' = 'detailed'): Promise<string> => {
    try {
      const prompt = `
        Create ${detail} study notes on the topic: "${topic}".
        Format them in markdown with headings, bullet points, and any relevant examples.
        If the topic is technical or scientific, include any relevant equations, diagrams, or code snippets.
        For mathematical equations, use LaTeX syntax with $ and $$ delimiters compatible with KaTeX.
      `;
      
      const messages: ChatMessage[] = [
        { role: 'system', content: 'You are an educational content creator specializing in creating comprehensive study materials.' },
        { role: 'user', content: prompt }
      ];
      const result = await callAIBackend(messages, { markdown: true });
      return formatMarkdownResponse(result);
    } catch (error: any) {
      console.error('Study notes generation error:', error);
      return "I couldn't generate study notes at this time. Please try again later.";
    }
  },

  /**
   * Generate quiz questions based on a topic
   */
  generateQuizQuestions: async (topic: string, count: number = 5, difficulty: 'easy' | 'medium' | 'hard' = 'medium'): Promise<string> => {
    try {
      const prompt = `
        Create ${count} ${difficulty} level quiz questions about "${topic}".
        For each question, provide the question, multiple choice options (A, B, C, D), the correct answer, and a brief explanation.
        Format using markdown with clear separation between questions.
      `;
      
      const messages: ChatMessage[] = [
        { role: 'system', content: 'You are an educational assessment specialist who creates effective quiz questions.' },
        { role: 'user', content: prompt }
      ];
      const result = await callAIBackend(messages, { markdown: true });
      return formatMarkdownResponse(result);
    } catch (error: any) {
      console.error('Quiz generation error:', error);
      return "I couldn't generate quiz questions at this time. Please try again later.";
    }
  },

  /**
   * Generate an explanation for a difficult concept
   */
  explainConcept: async (concept: string, level: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'): Promise<string> => {
    try {
      const prompt = `
        Explain the concept of "${concept}" at a ${level} level.
        Use simple language, analogies, and examples to make it clear.
      
        For any code examples, use appropriate code blocks with language specification.
      `;
      
      const messages: ChatMessage[] = [
        { role: 'system', content: 'You are an educational expert specializing in explaining complex concepts in accessible ways.' },
        { role: 'user', content: prompt }
      ];
      const result = await callAIBackend(messages, { 
        markdown: true,
        // Use retry for complex concepts to ensure quality
        retry: {
          times: 2,
          condition: (text: string) => text.length > 300 // Ensure we get a substantial explanation
        }
      });
      return formatMarkdownResponse(result);
    } catch (error: any) {
      console.error('Concept explanation error:', error);
      return "I couldn't generate an explanation for this concept right now. Please try again later.";
    }
  },

  // ================================================================================
  // NEW CHAT MANAGER INTEGRATION
  // ================================================================================

  /**
   * Create a new chat session using the enhanced chat manager
   */
  createChatSession: async (options: {
    user_id: string;
    session_title?: string;
    topic_id?: number;
    content_type?: string;
    content_id?: string;
    content_context?: any;
    model_id?: number;
    system_prompt?: string;
  }): Promise<ChatSession | null> => {
    try {
      const response = await fetch(`${API.BASE_URL}/api/ai/chat/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: options.user_id,
          session_title: options.session_title,
          topic_id: options.topic_id,
          content_type: options.content_type || 'generic',
          content_id: options.content_id,
          content_context: options.content_context,
          model_id: options.model_id,
          system_prompt: options.system_prompt
        })
      });
      
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to create session');
      }

      return data.session;
    } catch (error) {
      console.error('Error creating chat session:', error);
      return null;
    }
  },

  /**
   * Get user's chat sessions
   */
  getUserSessions: async (user_id: string, options?: {
    status?: string;
    limit?: number;
    offset?: number;
    search?: string;
  }): Promise<ChatSession[]> => {
    try {
      const params = new URLSearchParams({
        user_id,
        status: options?.status || 'active',
        limit: (options?.limit || 50).toString(),
        offset: (options?.offset || 0).toString()
      });

      if (options?.search) {
        params.append('search', options.search);
      }

      const response = await fetch(`${API.BASE_URL}/api/ai/chat/sessions?${params}`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to get sessions');
      }

      return data.sessions || [];
    } catch (error) {
      console.error('Error getting user sessions:', error);
      return [];
    }
  },

  /**
   * Send a message in a chat session
   */
  sendMessage: async (session_id: string, user_id: string, message: string, model?: string): Promise<{
    user_message: any;
    ai_response: any;
  } | null> => {
    try {
      const response = await fetch(`${API.BASE_URL}/api/ai/chat/sessions/${session_id}/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id,
          message,
          model: model || 'gpt-5'
        })
      });
      
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to send message');
      }

      return {
        user_message: data.user_message,
        ai_response: data.ai_response
      };
    } catch (error) {
      console.error('Error sending message:', error);
      return null;
    }
  },

  /**
   * Send a message with streaming response
   */
  sendMessageStream: async (
    session_id: string, 
    user_id: string, 
    message: string, 
    callbacks: StreamCallbacks,
    model?: string
  ): Promise<void> => {
    try {
      const response = await fetch(`${API.BASE_URL}/api/ai/chat/sessions/${session_id}/send-stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id,
          message,
          model: model || 'gpt-5'
        })
      });

      if (!response.ok || !response.body) {
        throw new Error(`Stream API error: ${response.statusText}`);
      }

      // Set up the event source for streaming
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      callbacks.onStart?.();

      // Process the SSE stream
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const eventData = JSON.parse(line.slice(6));

              switch (eventData.type) {
                case 'chunk':
                  if (eventData.content) {
                    callbacks.onChunk?.(eventData.content);
                  }
                  break;
                case 'complete':
                  if (eventData.content) {
                    callbacks.onComplete?.(eventData.content);
                  }
                  break;
                case 'error':
                  if (eventData.error) {
                    callbacks.onError?.(eventData.error);
                  }
                  break;
              }
            } catch (e) {
              console.error('Error parsing SSE event:', e);
            }
          }
        }
      }

      callbacks.onEnd?.();
    } catch (error) {
      console.error('Error in streaming message:', error);
      callbacks.onError?.(error instanceof Error ? error.message : 'Unknown streaming error');
      callbacks.onEnd?.();
    }
  },

  /**
   * Get messages for a chat session
   */
  getSessionMessages: async (session_id: string, user_id: string): Promise<StoredChatMessage[]> => {
    try {
      const response = await fetch(`${API.BASE_URL}/api/ai/chat/sessions/${session_id}/messages?user_id=${user_id}`);
      const data = await response.json();

      if (!data.success) throw new Error(data.message || 'Failed to get messages');
      return data.messages || [];
    } catch (error) {
      console.error('Error getting session messages:', error);
      return [];
    }
  },

  /**
   * Get chat analytics for a user
   */
  getChatAnalytics: async (user_id: string): Promise<ChatAnalytics | null> => {
    try {
      const response = await fetch(`${API.BASE_URL}/api/ai/chat/analytics/${user_id}?requesting_user_id=${user_id}`);
      const data = await response.json();

      if (!data.success) throw new Error(data.message || 'Failed to get analytics');
      return data.analytics;
    } catch (error) {
      console.error('Error getting chat analytics:', error);
      return null;
    }
  }
};

export default aiService;

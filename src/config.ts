// API Configuration for the application
export const API = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  KEY: process.env.NEXT_PUBLIC_API_KEY || '',
  ENDPOINTS: {
    AI: '/api/v1/ai',
    AI_CALL: '/api/v1/ai-call', 
    AUDIO_GENERATION: '/api/audio_generation',
    PLACES: '/api/v1/places',
    CATEGORIES: '/api/v1/categories',
    COUNTRIES: '/api/v1/countries',
  }
};

export default API;

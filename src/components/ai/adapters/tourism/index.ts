// Tourism-specific AI Adapters for Travel Tribe Smart Cities

export { default as HomepageAssistant } from './HomepageAssistant';
export { default as PlaceDetailAssistant } from './PlaceDetailAssistant';
export { default as BookingAssistant } from './BookingAssistant';
export { default as NavigationAssistant } from './NavigationAssistant';
export { default as AdminDashboardAssistant } from './AdminDashboardAssistant';
export { default as AccommodationAssistant } from './AccommodationAssistant';
export { default as AccommodationDetailAssistant } from './AccommodationDetailAssistant';
export { default as ServicesAssistant } from './ServicesAssistant';
export { default as GuidesAssistant } from './GuidesAssistant';
export { default as FavoritesAssistant } from './FavoritesAssistant';
export { default as ProfileAssistant } from './ProfileAssistant';
export { default as CategoryAssistant } from './CategoryAssistant';

// Type exports for convenience
export type { 
  ToolbarAction, 
  SuggestionAction, 
  AssistantMode,
  AIAssistantProps 
} from '../../types/AIAssistantTypes';

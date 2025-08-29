'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, BookOpen, ThumbsUp, ThumbsDown, RefreshCw } from 'lucide-react';
import aiService from '@/lib/ai-service';
import { coursesApi } from '@/lib/api';

// Course recommendation ko types
interface Recommendation {
  title: string;
  reason: string;
  relevanceScore: number;
  courseId?: number;
  thumbnail?: string;
}

// AI response ko possible types
interface AIRecommendationResponse {
  suggestions?: string[];
  [key: string]: any;
}

interface CourseRecommendationsProps {
  userInterests?: string[];
  previousCourses?: string[];
  className?: string;
}

export function CourseRecommendations({
  userInterests = ['competitive exams', 'mathematics', 'science'],
  previousCourses = ['Basic Mathematics', 'Physics Fundamentals'],
  className = ''
}: CourseRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedbackSent, setFeedbackSent] = useState<Record<string, boolean>>({});

  // AI bata recommendations fetch garne function
  const loadRecommendations = async () => {
    setLoading(true);
    setError('');
    
    try {
      // AI service bata recommendations liyera aauxa
      const aiRecommendationsResponse = await aiService.getLearningRecommendations(
        userInterests,
        previousCourses
      );
      
      // Type safety ko lagi unknown ma convert garera proper type ma cast garne
      const aiRecommendations = aiRecommendationsResponse as unknown as (AIRecommendationResponse | Recommendation[]);
      
      let processedRecommendations: Recommendation[] = [];
      
      // Response ko format anusar process garne
      if (Array.isArray(aiRecommendations)) {
        processedRecommendations = aiRecommendations;
      } else if (aiRecommendations.suggestions && Array.isArray(aiRecommendations.suggestions)) {
        processedRecommendations = aiRecommendations.suggestions.map((suggestion: string) => ({
          title: suggestion.split(':')[0] || suggestion,
          reason: suggestion.split(':')[1] || 'Recommended based on your interests',
          relevanceScore: 7
        }));
      }
      
      // Recommendations lai actual courses sanga match garne
      const enhancedRecommendations = await Promise.all(
        processedRecommendations.map(async (rec) => {
          try {
            // Recommendation title anusar courses khojne
            const searchResults = await coursesApi.getAll({ 
              search: rec.title
              // API le limit parameter support gardaina, first result use garne
            });
            
            if (searchResults && searchResults.courses && searchResults.courses.length > 0) {
              const matchedCourse = searchResults.courses[0];
              return {
                ...rec,
                courseId: matchedCourse.id,
                thumbnail: matchedCourse.thumbnail || ''
              };
            }
            
            return rec;
          } catch (error) {
            console.error('Error matching course recommendation:', error);
            return rec;
          }
        })
      );
      
      setRecommendations(enhancedRecommendations);
    } catch (error) {
      console.error('Error getting AI recommendations:', error);
      setError('Failed to load recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Component mount huda recommendations load garne
  useEffect(() => {
    loadRecommendations();
  }, []);

  // User le recommendation ma feedback dinda handle garne
  const handleFeedback = (title: string, positive: boolean) => {
    // Future recommendations improve garna feedback record garne
      setFeedbackSent(prev => ({ ...prev, [title]: true }));
    
    // Real implementation ma backend ma feedback pathauxa
    // to improve future recommendations
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <BookOpen className="h-5 w-5 mr-2" />
          AI-Powered Course Recommendations
        </CardTitle>
        <CardDescription>
          Personalized course suggestions based on your interests and learning history
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Loading state dekhauxa */}
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          /* Error bhayo bhane message ra retry button dekhauxa */
          <div className="text-center p-4">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={loadRecommendations} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {/* Recommendations list dekhauxa */}
              {recommendations.length > 0 ? (
                recommendations.map((rec, index) => (
                  <div 
                    key={index}
                    className="flex flex-col md:flex-row gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    {/* Course thumbnail image */}
                    {rec.thumbnail && (
                      <div className="w-full md:w-24 h-24 flex-shrink-0">
                        <img 
                          src={rec.thumbnail} 
                          alt={rec.title}
                          className="w-full h-full object-cover rounded-md"
                        />
                      </div>
                    )}
                    
                    <div className="flex-1">
                      <h3 className="font-medium text-lg">{rec.title}</h3>
                      <p className="text-sm text-muted-foreground">{rec.reason}</p>
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center">
                          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                            Relevance: {rec.relevanceScore}/10
                          </span>
                        </div>
                        
                        {/* Course ID xa bhane direct course page ma link garne */}
                        {rec.courseId ? (
                          <Button 
                            variant="default" 
                            size="sm"
                            asChild
                          >
                            <a href={`/courses/${rec.courseId}`}>
                              View Course
                            </a>
                          </Button>
                        ) : (
                          /* Course ID xaina bhane search page ma redirect garne */
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                          >
                            <a href={`/courses?search=${encodeURIComponent(rec.title)}`}>
                              Find Similar
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    {/* Feedback buttons - like/dislike */}
                    {!feedbackSent[rec.title] && (
                      <div className="flex flex-row md:flex-col gap-2 items-center">
                        <Button
                          onClick={() => handleFeedback(rec.title, true)}
                          variant="ghost"
                          size="icon"
                          title="This recommendation is helpful"
                        >
                          <ThumbsUp className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() => handleFeedback(rec.title, false)}
                          variant="ghost"
                          size="icon"
                          title="This recommendation is not helpful"
                        >
                          <ThumbsDown className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                /* Recommendations xaina bhane message dekhauxa */
                <div className="text-center p-4">
                  <p className="text-muted-foreground mb-4">No recommendations found. Try refining your interests.</p>
                </div>
              )}
            </div>
            
            {/* Refresh button */}
            <div className="mt-4 flex justify-end">
              <Button 
                onClick={loadRecommendations} 
                variant="outline" 
                size="sm"
                className="flex items-center"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Recommendations
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

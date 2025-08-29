"use client";

import React, { useState } from 'react';
import { Volume2, Loader2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { API } from '@/config';

interface TextToSpeechProps {
  text: string;
  language: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const TextToSpeech: React.FC<TextToSpeechProps> = ({
  text,
  language,
  className,
  size = 'md'
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateSpeech = async () => {
    if (!text || isLoading) return;
    
    // Ahile baji raheko kunai pani audio rokne
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      setIsPlaying(false);
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API.BASE_URL}/api/audio_generation/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text.substring(0, 3000), // Issues haru avoid garna text length lai limit garne
          language: language,
          voice_id: language.startsWith('ne') ? 'nepali-female' : 
                   language.startsWith('hi') ? 'hindi-female' : 'nova'
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Error generating speech: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.status === 'success' && data.audio_url) {
        const newAudio = new Audio(data.audio_url);
        
        newAudio.onended = () => {
          setIsPlaying(false);
        };
        
        newAudio.onerror = () => {
          setError('Error playing audio');
          setIsPlaying(false);
        };
        
        setAudio(newAudio);
        newAudio.play();
        setIsPlaying(true);
      } else {
        throw new Error(data.message || 'Failed to generate speech');
      }
    } catch (err) {
      console.error('Text-to-speech error:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate speech');
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlayback = () => {
    if (isPlaying && audio) {
      audio.pause();
      audio.currentTime = 0;
      setIsPlaying(false);
    } else if (audio) {
      audio.play();
      setIsPlaying(true);
    } else {
      generateSpeech();
    }
  };

  // Size variants
  const sizeClasses = {
    sm: "h-6 w-6 p-0",
    md: "h-8 w-8 p-0",
    lg: "h-10 w-10 p-0"
  };
  
  const iconSizes = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5"
  };

  return (
    <Button
      variant="outline"
      size="icon"
      className={`rounded-full ${sizeClasses[size]} ${className}`}
      onClick={togglePlayback}
      disabled={isLoading || !text || text.length === 0}
      title={error || "Convert text to speech"}
    >
      {isLoading ? (
        <Loader2 className={`${iconSizes[size]} animate-spin`} />
      ) : isPlaying ? (
        <VolumeX className={iconSizes[size]} />
      ) : (
        <Volume2 className={iconSizes[size]} />
      )}
    </Button>
  );
};

export default TextToSpeech; 
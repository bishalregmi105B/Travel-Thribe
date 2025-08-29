"use client";

// Main libraries ra components haru import gareko
import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaBrain, FaSpinner, FaRegCopy, FaCheck, FaExclamationTriangle, FaImage } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { generateImageFromText } from '@/lib/ai-service';
import { useAuth } from '@/contexts/AuthContext';

// Image generation ko options haru define gareko
const IMAGE_MODELS = [
  { value: 'dall-e-3', label: 'DALL-E 3 (Premium)' },
  { value: 'dall-e-2', label: 'DALL-E 2 (Standard)' },
  { value: 'stable-diffusion', label: 'Stable Diffusion' },
];

export default function ContentGenerator() {
  // State variables haru declare gareko
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState(IMAGE_MODELS[2].value); // Default to Stable Diffusion
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showFullImage, setShowFullImage] = useState(false);
  
  // Auth context bata user ko information nikalne
  const { isAuthenticated, user } = useAuth();
  
  // Reference variables
  const imageRef = useRef<HTMLImageElement>(null);
  const promptRef = useRef<HTMLTextAreaElement>(null);

  // Reset error state when prompt changes
  useEffect(() => {
    if (error) {
      setError(null);
    }
  }, [prompt, selectedModel]);

  // Copy button ko text reset after 2 seconds
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => {
        setCopied(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  // Image URL lai clipboard ma copy garne function
  const copyImageURL = () => {
    if (generatedImage) {
      navigator.clipboard.writeText(generatedImage)
        .then(() => setCopied(true))
        .catch(err => setError('Failed to copy image URL: ' + err.message));
    }
  };
}
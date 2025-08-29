"use client";

import { PlayCircle } from 'lucide-react';
import Link from 'next/link';

interface CourseCardProps {
  id: string;
  title: string;
  image: string;
  progress: number;
  instructor: string;
  watchedCount: number;
}

export default function CourseCard({ 
  id, 
  title, 
  image, 
  progress, 
  instructor,
  watchedCount
}: CourseCardProps) {
  return (
    <div className="group">
      <div className="relative rounded-lg overflow-hidden bg-gray-100 aspect-video">
        <img 
          src={image} 
          alt={title}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <PlayCircle className="text-white w-12 h-12" />
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
          <div 
            className="h-full bg-purple-600" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      
      <div className="mt-3">
        <h3 className="font-medium text-sm">{title}</h3>
        <div className="flex items-center gap-2 mt-1">
          <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center text-xs">
            {instructor.charAt(0)}
          </div>
          <p className="text-xs text-gray-500">{instructor}</p>
        </div>
        <div className="flex items-center gap-1 mt-1">
          <span className="text-xs text-purple-600">{watchedCount} Watched</span>
          <span className="text-xs text-gray-400">•</span>
          <span className="text-xs text-gray-500">Product Design</span>
        </div>
      </div>
    </div>
  );
}

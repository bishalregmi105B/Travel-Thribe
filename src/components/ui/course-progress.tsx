"use client";

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CourseProgressItemProps {
  id: string;
  title: string;
  instructor: string;
  progress: number;
  status: 'completed' | 'in-progress';
}

function CourseProgressItem({ id, title, instructor, progress, status }: CourseProgressItemProps) {
  return (
    <div className="flex items-center py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mr-4 text-gray-600 dark:text-gray-300">
        {instructor.charAt(0)}
      </div>
      
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium dark:text-white">{title}</h4>
          <button className={`text-xs px-3 py-1 rounded-full transition-colors ${
            status === 'completed' 
              ? 'bg-green-100 hover:bg-green-200 text-green-600 dark:bg-green-900/50 dark:text-green-400 dark:hover:bg-green-900/70' 
              : 'bg-purple-100 hover:bg-purple-200 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400 dark:hover:bg-purple-900/70'
          }`}>
            {status === 'completed' ? 'SHOW DETAILS' : 'CONTINUE'}
          </button>
        </div>
        
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs text-gray-500 dark:text-gray-400">Understanding Concept Of React</p> 
          <p className="text-xs text-gray-500 dark:text-gray-400">{progress}%</p>
        </div>
        
        <div className="w-full h-1 bg-gray-100 dark:bg-gray-700 rounded-full mt-2">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${
              status === 'completed' ? 'bg-green-500' : 'bg-purple-600'
            }`}
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}

interface CourseProgressContainerProps {
  courses: CourseProgressItemProps[];
}

export default function CourseProgress({ courses }: CourseProgressContainerProps) {
  if (!courses || courses.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h3 className="font-medium dark:text-white mb-2">Continue Watching</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">No courses in progress.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium dark:text-white">Continue Watching</h3>
        <div className="flex gap-1">
          <button className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
            <ChevronLeft size={16} className="text-gray-500 dark:text-gray-400"/>
          </button>
          <button className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
            <ChevronRight size={16} className="text-gray-500 dark:text-gray-400"/>
          </button>
        </div>
      </div>
      
      <div>
        {courses.map((course) => (
          <CourseProgressItem key={course.id} {...course} />
        ))}
      </div>
    </div>
  );
}

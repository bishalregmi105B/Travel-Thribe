"use client";

import { ChevronRight } from 'lucide-react';

interface MentorProps {
  name: string;
  role: string;
  status: 'online' | 'offline';
}

function MentorItem({ name, role, status }: MentorProps) {
  return (
    <div className="flex items-center justify-between py-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 px-2 rounded-lg transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-xs text-primary-600 dark:text-primary-400 transition-colors">
          {name.charAt(0)}
        </div>
        <div>
          <p className="text-sm font-medium dark:text-white">{name}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{role}</p>
        </div>
      </div>
      <button className={`text-xs px-2 py-1 rounded-full ${status === 'online' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'} transition-colors`}>
        {status === 'online' ? 'Online' : 'Offline'}
      </button>
    </div>
  );
}

export default function MentorSection() {
  const mentors = [
    { name: 'Prashant Kumar Singh', role: 'Frontend Developer', status: 'online' as const },
    { name: 'Prashant Kumar Singh', role: 'Frontend Developer', status: 'online' as const },
    { name: 'Prashant Kumar Singh', role: 'Frontend Developer', status: 'online' as const },
    { name: 'Prashant Kumar Singh', role: 'Frontend Developer', status: 'online' as const },
    { name: 'Prashant Kumar Singh', role: 'Frontend Developer', status: 'online' as const },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium dark:text-white">Your Mentor</h3>
        <button className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
          <ChevronRight size={16} />
        </button>
      </div>
      
      <div className="space-y-1">
        {mentors.map((mentor, index) => (
          <MentorItem key={index} {...mentor} />
        ))}
      </div>
      
      <button className="w-full mt-4 py-2 bg-primary-600 dark:bg-primary-700 text-white rounded-lg text-sm font-medium hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors">
        See All
      </button>
    </div>
  );
}

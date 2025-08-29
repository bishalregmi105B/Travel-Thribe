"use client";

import { MessageSquare, FileText, MoreHorizontal } from 'lucide-react';

export default function ProfileCard({ name = "Prashant" }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center transition-colors">
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-primary-600 flex items-center justify-center text-white text-3xl font-semibold">
          <img 
            src="/avatar-placeholder.png" 
            alt={name}
            className="w-full h-full rounded-full object-cover"
            onError={(e) => {
              e.currentTarget.src = '';
              e.currentTarget.classList.add('bg-primary-600');
              e.currentTarget.parentElement?.classList.add('flex', 'items-center', 'justify-center');
              const textNode = document.createTextNode(name.charAt(0));
              e.currentTarget.parentElement?.appendChild(textNode);
            }}
          />
        </div>
      </div>
      
      <div className="mt-4 text-center">
        <h3 className="font-medium dark:text-white">Good Morning {name}!</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Continue Your Journey And Achieve Your Target</p>
      </div>
      
      <div className="flex gap-2 mt-4">
        <button className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          <MessageSquare size={16} />
        </button>
        <button className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          <FileText size={16} />
        </button>
        <button className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          <MoreHorizontal size={16} />
        </button>
      </div>
    </div>
  );
}

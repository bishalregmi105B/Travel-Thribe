"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Cpu } from 'lucide-react';

interface LoadingIndicatorProps {
  message?: string;
  streamingResponse?: string;
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ 
  message = "AI is working on it", 
  streamingResponse = "Processing your request. This may take a moment..." 
}) => {
  return (
    // <motion.div 
    //   key="loading"
    //   initial={{ opacity: 0 }}
    //   animate={{ opacity: 1 }}
    //   exit={{ opacity: 0 }}
    //   className="flex flex-col items-center justify-center h-full w-full absolute inset-0 z-10 backdrop-blur-sm bg-white/30 dark:bg-gray-900/30 rounded-xl py-12"
    // >
    //   <div className="relative bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-6 backdrop-blur-sm bg-opacity-95 dark:bg-opacity-95 border border-gray-100 dark:border-gray-700">
    //     <div className="h-24 w-24 rounded-full border-4 border-primary-100 dark:border-primary-900/30 mb-5 mx-auto flex items-center justify-center">
    //       <div className="absolute inset-0 rounded-full border-t-4 border-primary-600 animate-spin"></div>
    //       <Cpu className="h-10 w-10 text-primary-600 dark:text-primary-400 animate-pulse" />
    //     </div>
    //     <p className="text-gray-800 dark:text-gray-200 font-medium text-center text-xl">
    //       {message}
    //     </p>
    //     <div className="text-gray-500 dark:text-gray-400 text-sm mt-3 max-w-md mx-auto leading-relaxed overflow-y-auto max-h-60 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg whitespace-pre-line">
    //       {streamingResponse}
    //     </div>
    //   </div>
    // </motion.div>
    <div>
      
    </div>
  );
};

export default LoadingIndicator;

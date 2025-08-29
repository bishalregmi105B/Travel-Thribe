"use client";

import React from 'react';
import ReactMarkdown from 'react-markdown';

// Simple Markdown Renderer for Tourism App
interface MarkdownRendererProps {
  content: string;
  className?: string;
}

// Type definitions for markdown components
interface MarkdownComponentProps {
  children?: React.ReactNode;
  href?: string;
  className?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  return (
    <div className={`prose prose-sm max-w-none ${className}`}>
      <ReactMarkdown
        components={{
          // Custom heading styles

          
          h1: ({ children }: MarkdownComponentProps) => (
            <h1 className="text-2xl font-bold text-gray-900 mb-4 mt-6">{children}</h1>
          ),
          h2: ({ children }: MarkdownComponentProps) => (
            <h2 className="text-xl font-semibold text-gray-800 mb-3 mt-5">{children}</h2>
          ),
          h3: ({ children }: MarkdownComponentProps) => (
            <h3 className="text-lg font-semibold text-gray-800 mb-2 mt-4">{children}</h3>
          ),
          h4: ({ children }: MarkdownComponentProps) => (
            <h4 className="text-base font-semibold text-gray-700 mb-2 mt-3">{children}</h4>
          ),
          h5: ({ children }: MarkdownComponentProps) => (
            <h5 className="text-sm font-semibold text-gray-700 mb-1 mt-2">{children}</h5>
          ),
          h6: ({ children }: MarkdownComponentProps) => (
            <h6 className="text-sm font-medium text-gray-600 mb-1 mt-2">{children}</h6>
          ),
          
          // Paragraph styles
          p: ({ children }: MarkdownComponentProps) => (
            <p className="text-gray-700 leading-relaxed mb-3">{children}</p>
          ),
          
          // List styles
          ul: ({ children }: MarkdownComponentProps) => (
            <ul className="list-disc list-inside mb-3 text-gray-700 space-y-1">{children}</ul>
          ),
          ol: ({ children }: MarkdownComponentProps) => (
            <ol className="list-decimal list-inside mb-3 text-gray-700 space-y-1">{children}</ol>
          ),
          li: ({ children }: MarkdownComponentProps) => (
            <li className="ml-2">{children}</li>
          ),
          
          // Link styles with special handling for navigation links
          a: ({ href, children }: MarkdownComponentProps) => {
            // Check if this is a navigation link with coordinates
            const isNavigationLink = href?.includes('/navigate?lat=') && href?.includes('lng=');
            
            if (isNavigationLink) {
              return (
                <a 
                  href={href} 
                  className="inline-flex items-center gap-2 bg-green-50 hover:bg-green-100 border border-green-200 rounded-lg px-4 py-2 text-green-700 hover:text-green-800 font-medium transition-all no-underline my-2"
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  🧭 {children}
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z"/>
                  </svg>
                </a>
              );
            }
            
            return (
              <a 
                href={href} 
                className="text-blue-600 hover:text-blue-800 underline decoration-blue-300 hover:decoration-blue-500 transition-colors"
                target="_blank" 
                rel="noopener noreferrer"
              >
                {children}
              </a>
            );
          },
          
          // Emphasis styles
          strong: ({ children }: MarkdownComponentProps) => (
            <strong className="font-semibold text-gray-900">{children}</strong>
          ),
          em: ({ children }: MarkdownComponentProps) => (
            <em className="italic text-gray-800">{children}</em>
          ),
          
          // Code styles
          code: ({ children, className }: MarkdownComponentProps) => {
            const isInline = !className;
            
            if (isInline) {
              return (
                <code className="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">
                  {children}
                </code>
              );
            }
            
            return (
              <pre className="bg-gray-50 border border-gray-200 rounded-lg p-4 overflow-x-auto mb-4">
                <code className="text-gray-800 text-sm font-mono whitespace-pre">
                  {children}
                </code>
              </pre>
            );
          },
          
          // Blockquote styles
          blockquote: ({ children }: MarkdownComponentProps) => (
            <blockquote className="border-l-4 border-blue-200 pl-4 italic text-gray-600 mb-4 bg-blue-50 py-2">
              {children}
            </blockquote>
          ),
          
          // Table styles
          table: ({ children }: MarkdownComponentProps) => (
            <div className="overflow-x-auto mb-4">
              <table className="min-w-full border border-gray-200 rounded-lg">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }: MarkdownComponentProps) => (
            <thead className="bg-gray-50">{children}</thead>
          ),
          tbody: ({ children }: MarkdownComponentProps) => (
            <tbody className="divide-y divide-gray-200">{children}</tbody>
          ),
          tr: ({ children }: MarkdownComponentProps) => (
            <tr className="hover:bg-gray-50">{children}</tr>
          ),
          th: ({ children }: MarkdownComponentProps) => (
            <th className="px-4 py-2 text-left text-sm font-semibold text-gray-900 border-b border-gray-200">
              {children}
            </th>
          ),
          td: ({ children }: MarkdownComponentProps) => (
            <td className="px-4 py-2 text-sm text-gray-700 border-b border-gray-200">
              {children}
            </td>
          ),
          
          // Horizontal rule
          hr: () => (
            <hr className="border-gray-300 my-6" />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
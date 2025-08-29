"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Inbox, 
  BookOpen, 
  CheckSquare, 
  Users, 
  Settings, 
  LogOut
} from 'lucide-react';
// import { ThemeToggle } from '../theme/theme-toggle';

export default function Sidebar() {
  const pathname = usePathname();
  
  const isActive = (path: string) => {
    return pathname === path || pathname.startsWith(`${path}/`);
  };
  
  return (
    <div className="w-[220px] h-screen bg-white dark:bg-gray-950 border-r border-gray-100 dark:border-gray-800 flex flex-col overflow-y-auto">
      <div className="p-6">
        <Link href="/app/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center">
            <span className="text-white font-bold">C</span>
          </div>
          <span className="font-bold text-primary-600 dark:text-primary-500 uppercase">Coursue</span>
        </Link>
      </div>
      
      <div className="mt-2">
        <div className="px-6 py-2">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">OVERVIEW</h3>
          <nav className="space-y-1">
            <Link 
              href="/app/dashboard" 
              className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-colors ${isActive('/dashboard') 
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
            <Link 
              href="/app/inbox" 
              className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-colors ${isActive('/inbox') 
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            >
              <Inbox size={18} />
              <span>Inbox</span>
            </Link>
            <Link 
              href="/app/lessons" 
              className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-colors ${isActive('/lessons') 
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            >
              <BookOpen size={18} />
              <span>Lesson</span>
            </Link>
            <Link 
              href="/app/tasks" 
              className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-colors ${isActive('/tasks') 
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            >
              <CheckSquare size={18} />
              <span>Task</span>
            </Link>
            <Link 
              href="/app/groups" 
              className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-colors ${isActive('/groups') 
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            >
              <Users size={18} />
              <span>Group</span>
            </Link>
          </nav>
        </div>
        
        <div className="px-6 py-2 mt-4">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">FRIENDS</h3>
          <div className="space-y-3 mt-2">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                  <div className="w-full h-full flex items-center justify-center text-xs text-gray-600 dark:text-gray-300">
                    P
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium">Prashant</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Online member</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="mt-auto px-6 py-4">
        <div className="px-6 py-2">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400">SETTINGS</h3>
            {/* <ThemeToggle /> */}
          </div>
          <nav className="space-y-1">
            <Link 
              href="/app/settings" 
              className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-colors ${isActive('/settings') 
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            >
              <Settings size={18} />
              <span>Settings</span>
            </Link>
            <Link 
              href="/app/logout" 
              className="flex items-center gap-3 text-red-500 dark:text-red-400 py-2 px-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}

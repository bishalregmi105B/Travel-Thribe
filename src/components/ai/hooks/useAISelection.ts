"use client";

import { useState, useRef, useCallback, useEffect } from 'react';
import { SelectionPosition } from '../types/AIAssistantTypes';
import { useAI } from '@/contexts/AIContext';

/**
 * AI features ko laagi text selection handle garne hook
 * 
 * Yesle nima kaam haru garcha:
 * - User ko text selections lai track garne
 * - UI elements lai selection ko position anusar rakhne
 * - Toolbar ra suggestion bubble ko visibility manage garne
 */
export const useAISelection = () => {
  const [selectedText, setSelectedText] = useState('');
  const [selectionPosition, setSelectionPosition] = useState<SelectionPosition | null>(null);
  const [isToolbarVisible, setIsToolbarVisible] = useState(false);
  const [isAutoBubbleVisible, setIsAutoBubbleVisible] = useState(false);
  
  const selectionTimeout = useRef<NodeJS.Timeout | null>(null);
  const autoBubbleTimeout = useRef<NodeJS.Timeout | null>(null);
  
  // Selection data share garne context
  const aiContext = useAI();
  
  // Text selection handle garne
  const handleSelection = useCallback((event: MouseEvent) => {
    // Pahile bhayeko selection timeout clear garne
    if (selectionTimeout.current) {
      clearTimeout(selectionTimeout.current);
    }
    
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      // Toolbar lai turunte hide nagarne - buttons click garna time dine
      selectionTimeout.current = setTimeout(() => {
        setIsToolbarVisible(false);
        setSelectedText('');
      }, 300);
      return;
    }
    
    // Selection document ko kunai pani part bhitra cha ki nai check garne
    const selectedStr = selection.toString().trim();
    if (selectedStr.length > 5) { // Selection ko minimum length
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      // Toolbar ko laagi dherai space sahit position calculate garne
      const position = {
        x: rect.left + (rect.width / 2), // Selection ko center
        y: Math.max(rect.top - 10, 60), // Selection bhanda mathi, top bata minimum distance ma
        height: rect.height,
        width: rect.width
      };
        setSelectionPosition(position);
      setSelectedText(selectedStr);
      
      // Current selection lai context bata aru components lai available garaune
      if (aiContext && typeof aiContext.setSelectedText === 'function') {
        aiContext.setSelectedText(selectedStr);
      }
      
      // Better UX ko laagi toolbar turunte dekhaaune
      setIsToolbarVisible(true);
      
      // Auto-suggestion bubble dekhaauna delay pachhi timeout set garne
      if (autoBubbleTimeout.current) {
        clearTimeout(autoBubbleTimeout.current);
      }
      
      autoBubbleTimeout.current = setTimeout(() => {
        setIsAutoBubbleVisible(true);
      }, 1500); // 1.5 seconds pachhi auto-suggestion dekhaaune
    } else {
      // Choto selection ko laagi pani turunte hide nagarne
      selectionTimeout.current = setTimeout(() => {
        setIsToolbarVisible(false);
      }, 300);
    }
  }, [aiContext]);
  
  // Selection ra related UI elements lai clear garne
  const clearSelection = useCallback(() => {
    // Button click garna time dina toolbar hide garne kaam ali delay garne
    setTimeout(() => {
      setSelectedText('');
      setIsToolbarVisible(false);
      setIsAutoBubbleVisible(false);
      
      // Pending timeouts lai clear garne
      if (selectionTimeout.current) clearTimeout(selectionTimeout.current);
      if (autoBubbleTimeout.current) clearTimeout(autoBubbleTimeout.current);
      
      // Browser ko actual selection clear garne kosis garne
      if (window.getSelection) {
        const selection = window.getSelection();
        if (selection) selection.removeAllRanges();
      }
    }, 100);
  }, []);
  
  // Selection area bahira click handle garne
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Toolbar or bubble element ma click gareko ho bhane hide nagarne
      const target = event.target as HTMLElement;
      if (target.closest('.ai-toolbar') || target.closest('.ai-suggestion-bubble')) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      
      // Natra, immediately hide garne
      if (isToolbarVisible || isAutoBubbleVisible) {
        setIsToolbarVisible(false);
        setIsAutoBubbleVisible(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isToolbarVisible, isAutoBubbleVisible]);
  
  // Component unmount hunda timeouts cleanup garne
  useEffect(() => {
    return () => {
      if (selectionTimeout.current) clearTimeout(selectionTimeout.current);
      if (autoBubbleTimeout.current) clearTimeout(autoBubbleTimeout.current);
    };
  }, []);
  
  return {
    selectedText,
    selectionPosition,
    isToolbarVisible,
    isAutoBubbleVisible,
    handleSelection,
    clearSelection,
    setIsToolbarVisible,
    setIsAutoBubbleVisible
  };
};

"use client";

import React from 'react';
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LanguageSelectorProps {
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
  className?: string;
  label?: string;
}

const LANGUAGE_OPTIONS = {
  'en-US': 'English (US)',
  'hi-IN': 'Hindi',
  'ne-NP': 'Nepali',
  'es-ES': 'Spanish',
  'fr-FR': 'French',
  'de-DE': 'German'
};

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onLanguageChange,
  className,
  label = "Language"
}) => {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="text-xs text-muted-foreground whitespace-nowrap">{label}:</span>
      <Select value={selectedLanguage} onValueChange={onLanguageChange}>
        <SelectTrigger className="h-8 w-[110px] text-xs">
          <SelectValue placeholder="Select language" />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(LANGUAGE_OPTIONS).map(([code, name]) => (
            <SelectItem key={code} value={code} className="text-xs">
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default LanguageSelector; 
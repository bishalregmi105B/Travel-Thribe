"use client";

import React, { useState, useMemo, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, coy } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import 'katex/dist/katex.min.css';
import { useTheme } from 'next-themes';

// --- TYPE DEFINITIONS ---
interface MarkdownRendererProps {
  content: string;
  className?: string;
}

type MarkdownComponentProps = {
  node?: any;
  children?: React.ReactNode;
  className?: string;
  [key: string]: any;
};

// --- STACKEDIT-INSPIRED MATH PREPROCESSING SYSTEM ---

// Pattern for math delimiters - similar to StackExchange approach
const MATH_SPLIT_PATTERN = /(\$\$?|\\(?:begin|end)\{[a-z]*\*?\}|\\\[|\\\]|\\\(|\\\)|`[^`]*`|```[\s\S]*?```)/i;

// Global variables for math processing
let mathStorage: string[] = [];
let codeBlockStorage: string[] = [];

/**
 * StackEdit-style math extraction - removes math before markdown processing
 */
function extractMathStackEditStyle(text: string): string {
  mathStorage = [];
  codeBlockStorage = [];
  
  // Step 1: Extract code blocks first (they have highest priority)
  text = text.replace(/(```[\s\S]*?```)/g, (match) => {
    codeBlockStorage.push(match);
    return `<<STACKEDIT_CODE_${codeBlockStorage.length - 1}>>`;
  });

  // Step 2: Extract inline code spans
  text = text.replace(/(`[^`\n]+`)/g, (match) => {
    codeBlockStorage.push(match);
    return `<<STACKEDIT_CODE_${codeBlockStorage.length - 1}>>`;
  });

  // Step 3: Split text by potential math delimiters
  const blocks = text.split(MATH_SPLIT_PATTERN);
  let start = null;
  let end = null;
  let braces = 0;

  for (let i = 1; i < blocks.length; i += 2) {
    const block = blocks[i];
    
    if (!block) continue;

    // Skip if it's a protected code block
    if (block.startsWith('<<STACKEDIT_CODE_')) {
      continue;
    }

    if (start !== null) {
      // We're inside math - look for end delimiter or balance braces
      if (block === end) {
        if (braces === 0) {
          // Found matching end delimiter
          const mathContent = blocks.slice(start, i + 1).join('');
          processStackEditMathBlock(start, i, blocks, mathContent);
          start = end = null;
        }
      } else if (block === '{') {
        braces++;
      } else if (block === '}' && braces > 0) {
        braces--;
      } else if (block.includes('\n\n')) {
        // Paragraph break - stop math mode
        start = end = null;
        braces = 0;
      }
    } else {
      // Look for math start delimiters
      if (block === '$' || block === '$$') {
        start = i;
        end = block;
        braces = 0;
      } else if (block.match(/\\begin\{([^}]+)\}/)) {
        start = i;
        end = block.replace('\\begin', '\\end');
        braces = 0;
      } else if (block === '\\[') {
        start = i;
        end = '\\]';
        braces = 0;
      } else if (block === '\\(') {
        start = i;
        end = '\\)';
        braces = 0;
      }
    }
  }

  return blocks.join('');
}

/**
 * Process a math block - clean it and store it safely
 */
function processStackEditMathBlock(startIdx: number, endIdx: number, blocks: string[], mathContent: string): void {
  // Clean the math content
  let cleanMath = mathContent
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Apply StackEdit-style math cleaning
  cleanMath = cleanStackEditMathExpression(cleanMath);

  // Clear the blocks and replace with placeholder
  const placeholder = `@@STACKEDIT_MATH_${mathStorage.length}@@`;
  mathStorage.push(cleanMath);
  
  for (let i = startIdx; i <= endIdx; i++) {
    blocks[i] = (i === startIdx) ? placeholder : '';
  }
}

/**
 * Clean math expressions using StackEdit-inspired techniques
 */
function cleanStackEditMathExpression(mathExpr: string): string {
  // Remove outer delimiters for processing
  let content = mathExpr;
  const isDisplayMath = content.startsWith('$$') && content.endsWith('$$');
  
  if (isDisplayMath) {
    content = content.slice(2, -2);
  } else if (content.startsWith('$') && content.endsWith('$')) {
    content = content.slice(1, -1);
  }

  // Apply conservative cleaning - only fix obvious errors
  content = content
    // Fix basic spacing issues
    .replace(/\s+/g, ' ')
    .trim()
    // Fix obvious bracket mismatches (conservative)
    .replace(/\\\s+left/g, '\\left')
    .replace(/\\\s+right/g, '\\right')
    // Fix basic fraction issues
    .replace(/\\frac\s+\{/g, '\\frac{')
    // Fix percentage symbols
    .replace(/(\d+)\s*%/g, '$1\\%');

  // If the content is too complex or long, convert to fallback
  if (content.length > 150 || hasStackEditComplexNesting(content)) {
    return createStackEditMathFallback(content);
  }

  // Restore delimiters
  if (isDisplayMath) {
    return `$$${content}$$`;
  } else if (mathExpr.startsWith('$')) {
    return `$${content}$`;
  }
  
  return mathExpr;
}

/**
 * Check for complex nesting that might cause issues
 */
function hasStackEditComplexNesting(content: string): boolean {
  const complexPatterns = [
    /\\left\[.*\\left\(/,  // Nested delimiters
    /\\frac\{[^}]*\\frac/,  // Nested fractions
    /\{[^}]*\{[^}]*\{/,     // Triple nesting
    /\\text\{[^}]*\\text/,  // Nested text commands
    /\\frac\{100\s*\+\s*\d+\}\{100\}/,  // Specific problematic pattern
  ];
  
  return complexPatterns.some(pattern => pattern.test(content));
}

/**
 * Create a readable fallback for complex math
 */
function createStackEditMathFallback(content: string): string {
  const simplified = content
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\left\[/g, '[')
    .replace(/\\right\]/g, ']')
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\^\{([^}]+)\}/g, '^($1)')
    .replace(/\{([^}]+)\}/g, '$1')
    .replace(/\\/g, '')
    .substring(0, 100);
    
  return `**[Math: ${simplified}...]**`;
}

/**
 * Restore math expressions after markdown processing
 */
function restoreStackEditMath(text: string): string {
  // Restore math expressions
  text = text.replace(/@@STACKEDIT_MATH_(\d+)@@/g, (match, index) => {
    return mathStorage[parseInt(index)] || match;
  });

  // Restore code blocks
  text = text.replace(/<<STACKEDIT_CODE_(\d+)>>/g, (match, index) => {
    return codeBlockStorage[parseInt(index)] || match;
  });

  return text;
}

// --- IMPROVED PRE-PROCESSOR FOR AI-GENERATED MARKDOWN ---

/**
 * Processes citation tags and converts them to proper HTML
 */
function processCitations(content: string): string {
  // Remove cite_start tags (they just mark the beginning of cited content)
  content = content.replace(/\[cite_start\]/g, '');
  
  // Remove cite_end tags if they exist
  content = content.replace(/\[cite_end\]/g, '');
  
  // Convert numbered citations to styled spans (handle both spaced and non-spaced versions)
  content = content.replace(/\[cite:\s*(\d+(?:,\s*\d+)*)\]/g, '<span class="citation" title="Citation reference">[$1]</span>');
  content = content.replace(/\[cite:(\d+(?:,\d+)*)\]/g, '<span class="citation" title="Citation reference">[$1]</span>');
  
  return content;
}

/**
 * Processes special Unicode characters and symbols commonly used in academic content
 */
function processSpecialCharacters(content: string): string {
  // Protect LaTeX expressions first
  const latexExpressions: string[] = [];
  content = content.replace(/(\$\$[\s\S]*?\$\$|\$[^$\n]*?\$|`[^`]*`)/g, (match) => {
    latexExpressions.push(match);
    return `<<PROTECTED_MATH_${latexExpressions.length - 1}>>`;
  });

  // Convert common academic symbols outside of math mode
  const symbolReplacements = {
    // Mathematical operators
    '×': '×',
    '·': '·', 
    '±': '±',
    '∓': '∓',
    '≤': '≤',
    '≥': '≥',
    '≠': '≠',
    '≈': '≈',
    '∞': '∞',
    '∫': '∫',
    '∑': '∑',
    '∏': '∏',
    '∂': '∂',
    '∇': '∇',
    '√': '√',
    
    // Greek letters (common ones used outside math mode)
    'α': 'α',
    'β': 'β', 
    'γ': 'γ',
    'δ': 'δ',
    'ε': 'ε',
    'θ': 'θ',
    'λ': 'λ',
    'μ': 'μ',
    'π': 'π',
    'ρ': 'ρ',
    'σ': 'σ',
    'τ': 'τ',
    'φ': 'φ',
    'ω': 'ω',
    
    // Arrows
    '→': '→',
    '←': '←',
    '↑': '↑',
    '↓': '↓',
    '⇒': '⇒',
    '⇐': '⇐',
    '⇔': '⇔',
    
    // Special bullets and list markers
    '•': '•',
    '◦': '◦',
    '▪': '▪',
    '▫': '▫',
    '‣': '‣',
    
    // Degree and other symbols
    '°': '°',
    '′': '′',
    '″': '″',
    '‰': '‰',
    '℃': '℃',
    '℉': '℉',
  };
  
  // Apply symbol replacements
  Object.entries(symbolReplacements).forEach(([symbol, replacement]) => {
    const regex = new RegExp(symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    content = content.replace(regex, replacement);
  });
  
  // Restore LaTeX expressions
  content = content.replace(/<<PROTECTED_MATH_(\d+)>>/g, (_, index) => latexExpressions[parseInt(index)]);
  
  return content;
}

/**
 * Handles special markdown table enhancements
 */
function processTableEnhancements(content: string): string {
  // Enhance table cells with better alignment and math support
  content = content.replace(/\|([^|\n]*)\|/g, (match, cellContent) => {
    let processed = cellContent.trim();
    
    // Handle center alignment indicators
    if (processed.startsWith(':') && processed.endsWith(':')) {
      processed = processed.slice(1, -1).trim();
      return `| <div style="text-align: center;">${processed}</div> |`;
    }
    
    // Handle right alignment indicators  
    if (processed.endsWith(':')) {
      processed = processed.slice(0, -1).trim();
      return `| <div style="text-align: right;">${processed}</div> |`;
    }
    
    return match;
  });
  
  return content;
}

/**
 * Processes emoji and special formatting
 */
function processEmojiAndFormatting(content: string): string {
  // Convert common emoji shortcodes to actual emoji
  const emojiMap = {
    ':rocket:': '🚀',
    ':fire:': '🔥',
    ':star:': '⭐',
    ':check:': '✅',
    ':cross:': '❌',
    ':warning:': '⚠️',
    ':info:': 'ℹ️',
    ':bulb:': '💡',
    ':gear:': '⚙️',
    ':shield:': '🛡️',
    ':key:': '🔑',
    ':target:': '🎯',
    ':trophy:': '🏆',
    ':bookmark:': '🔖',
    ':pushpin:': '📌',
    ':paperclip:': '📎',
    ':link:': '🔗',
  };
  
  Object.entries(emojiMap).forEach(([shortcode, emoji]) => {
    const regex = new RegExp(shortcode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    content = content.replace(regex, emoji);
  });
  
  return content;
}

/**
 * Processes academic list formatting with special bullets
 */
function processAcademicLists(content: string): string {
  // Protect math expressions first
  const mathExpressions: string[] = [];
  content = content.replace(/(\$\$[\s\S]*?\$\$|\$[^$\n]*?\$)/g, (match) => {
    mathExpressions.push(match);
    return `<<PROTECTED_MATH_${mathExpressions.length - 1}>>`;
  });

  // Convert bullet point patterns commonly used in academic content
  // Handle lines that start with • (bullet)
  content = content.replace(/^(\s*)•\s+(.+)$/gm, '$1- $2');
  
  // Handle lines that start with ◦ (hollow bullet)
  content = content.replace(/^(\s*)◦\s+(.+)$/gm, '$1  - $2');
  
  // Handle lines that start with ▪ (square bullet)
  content = content.replace(/^(\s*)▪\s+(.+)$/gm, '$1- $2');
  
  // Handle special academic formatting patterns
  // Convert **Definition:** to a special format
  content = content.replace(/\*\*Definition:\*\*/g, '**📚 Definition:**');
  content = content.replace(/\*\*Example:\*\*/g, '**💡 Example:**');
  content = content.replace(/\*\*Formula:\*\*/g, '**📐 Formula:**');
  content = content.replace(/\*\*Solution:\*\*/g, '**🔧 Solution:**');
  content = content.replace(/\*\*Note:\*\*/g, '**📝 Note:**');
  content = content.replace(/\*\*Important:\*\*/g, '**⚠️ Important:**');
  content = content.replace(/\*\*Key Point:\*\*/g, '**🔑 Key Point:**');
  content = content.replace(/\*\*IOE Tip:\*\*/g, '**🎯 IOE Tip:**');
  content = content.replace(/\*\*Hot-Spot:\*\*/g, '**🔥 Hot-Spot:**');
  
  // Restore math expressions
  content = content.replace(/<<PROTECTED_MATH_(\d+)>>/g, (_, index) => mathExpressions[parseInt(index)]);
  
  return content;
}

/**
 * Escapes brackets that might interfere with LaTeX rendering
 */
function escapeBrackets(content: string): string {
  // Protect LaTeX expressions first
  const latexExpressions: string[] = [];
  content = content.replace(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\(.*?\\\)|`[^`]*`)/g, (match) => {
    latexExpressions.push(match);
    return `<<PROTECTED_LATEX_${latexExpressions.length - 1}>>`;
  });

  // Process citations properly
  content = processCitations(content);
  
  // Restore LaTeX expressions
  content = content.replace(/<<PROTECTED_LATEX_(\d+)>>/g, (_, index) => latexExpressions[parseInt(index)]);
  
  return content;
}

/**
 * Escapes chemical formulas and expressions
 */
function escapeMhchem(content: string): string {
  // This function can be extended to handle chemical formula escaping if needed
  // For now, we'll keep it simple and just return the content
  return content;
}

/**
 * Cleans up malformed LaTeX to prevent infinite loops and parsing errors
 */
function cleanupMalformedLatex(content: string): string {
  // Remove or fix problematic patterns that cause infinite loops
  
  // Fix the specific problematic patterns from the error messages
  content = content.replace(/\\%\s*\\text\{\s*([^}]*)\s*\}/g, '$1');
  content = content.replace(/\\\\\s*\\text\{\s*([^}]*)\s*\}/g, '\\text{$1}');
  content = content.replace(/\\\s+\\text\{/g, '\\text{');
  
  // Fix malformed fractions with extra braces and backslashes
  content = content.replace(/\\frac\{\\\s*([^}]*)\s*\+\s*([^}]*)\s*\}\^\{([^}]*)\}/g, '\\frac{$1 + $2}{$3}');
  content = content.replace(/\\frac\{\\\s*([^}]*)\s*\}\^\{([^}]*)\}/g, '\\frac{$1}{$2}');
  content = content.replace(/\}\^\{\\\s*([^}]*)\s*-\s*([^}]*)\s*\}/g, '}^{$1-$2}');
  
  // Fix broken left/right delimiters with backslashes
  content = content.replace(/\\\s*\\left\[/g, '\\left[');
  content = content.replace(/\\\s*\\right\]/g, '\\right]');
  content = content.replace(/\\\s*\\left\(/g, '\\left(');
  content = content.replace(/\\\s*\\right\)/g, '\\right)');
  
  // Fix complex patterns that cause parse errors
  content = content.replace(/\\\{100\}\\right\)\^\{/g, '{100})^{');
  content = content.replace(/\\frac\{100\s*\+\s*x\}\{\{100\}\s*\\right\)/g, '\\frac{100 + x}{100}');
  content = content.replace(/\\left\[\s*\\left\(\s*\\frac/g, '\\left[\\left(\\frac');
  
  // Fix percentage and fraction combinations
  content = content.replace(/(\d+)\s*\+\s*(\d+)\s*\}\{100\}/g, '$1 + $2}{100}');
  content = content.replace(/\}\{100\}\s*\\right\)\^\{(\d+)/g, '}{100})^{$1}');
  
  // Remove stray backslashes that cause parsing issues
  content = content.replace(/(?<!\\)\\(?![a-zA-Z{])/g, '');
  content = content.replace(/\\\s+([a-zA-Z])/g, '\\$1');
  
  // Fix unbalanced braces
  content = content.replace(/\\frac\{([^}]*)\}\{?\s*$/, '\\frac{$1}{1}');
  content = content.replace(/\\frac\{([^}]*)\}\{([^}]*)\}\{/, '\\frac{$1}{$2}');
  
  // Fix incomplete commands
  content = content.replace(/\\frac\s*(\w+|\d+)\s*(\w+|\d+)(?!\{)/g, '\\frac{$1}{$2}');
  
  // Remove circular or recursive patterns
  content = content.replace(/\\text\{\\text\{/g, '\\text{');
  content = content.replace(/\}\}\}/g, '}}');
  
  // Fix incomplete delimiters
  content = content.replace(/\\left(?!\s*[\[\(\{])/g, '\\left(');
  content = content.replace(/\\right(?!\s*[\]\)\}])/g, '\\right)');
  
  // Fix mismatched left/right pairs
  const leftCount = (content.match(/\\left/g) || []).length;
  const rightCount = (content.match(/\\right/g) || []).length;
  if (leftCount > rightCount) {
    content += ' \\right.'.repeat(leftCount - rightCount);
  } else if (rightCount > leftCount) {
    content = '\\left. '.repeat(rightCount - leftCount) + content;
  }
  
  // Remove potentially problematic nested structures
  content = content.replace(/\$\$\$+/g, '$$');
  content = content.replace(/\$\$\s*\$\$/g, '');
  
  // Fix specific patterns that cause "Unexpected character" errors
  content = content.replace(/\\\s*(\d+)/g, '$1');
  content = content.replace(/\{\\\s*([^}]*)\}/g, '{$1}');
  
  // Fix specific error patterns from the image
  content = content.replace(/\\frac\{100\s*\+\s*x\}\{100\}\)\^\{(\d+)\}/g, '\\frac{100 + x}{100})^{$1}');
  content = content.replace(/\\left\(\s*\\frac\{100\s*\+\s*x\}\{100\}\s*\\right\)\^\{(\d+)\}/g, '\\left(\\frac{100 + x}{100}\\right)^{$1}');
  
  return content;
}

/**
 * Preprocesses LaTeX content by replacing delimiters and escaping certain characters.
 *
 * @param content The input string containing LaTeX expressions.
 * @returns The processed string with replaced delimiters and escaped characters.
 */
export function preprocessLaTeX(content: string, useStackEditMode: boolean = true): string {
  if (!content) {
    return "";
  }

  // Use StackEdit-inspired approach for better reliability
  if (useStackEditMode) {
    // Step 1: Extract math using StackEdit's proven method
    content = extractMathStackEditStyle(content);

    // Step 2: Apply other processing (non-math content)
    content = processSpecialCharacters(content);
    content = processEmojiAndFormatting(content);
    content = processAcademicLists(content);
    content = processTableEnhancements(content);
    content = processCitations(content);

    // Step 3: Restore math content
    content = restoreStackEditMath(content);

    return content;
  }

  // Fallback to original approach
  // Step 0: Pre-validate and neutralize dangerous patterns
  content = preValidateLatex(content);

  // Step 1: Protect code blocks
  const codeBlocks: string[] = [];
  content = content.replace(/(```[\s\S]*?```|`[^`\n]+`)/g, (match, code) => {
    codeBlocks.push(code);
    return `<<CODE_BLOCK_${codeBlocks.length - 1}>>`;
  });

  // Step 2: Protect existing LaTeX expressions
  const latexExpressions: string[] = [];
  content = content.replace(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\(.*?\\\))/g, (match) => {
    latexExpressions.push(match);
    return `<<LATEX_${latexExpressions.length - 1}>>`;
  });

  // Step 3: Handle common LaTeX patterns that might be broken
  // Fix common fraction patterns - be more specific and careful
  content = content.replace(/\\?frac\s*(\d+)\s*\+\s*(\w)(\d+)/g, '\\frac{$1 + $2$3}{}');
  content = content.replace(/\\?frac(\d+)(\d+)/g, '\\frac{$1}{$2}');
  content = content.replace(/frac(\d+)\s*(\w+)/g, '\\frac{$1}{$2}');
  
  // Fix specific problematic patterns from the current errors
  content = content.replace(/\\frac\{100\s*\+\s*100\}\{100\}/g, '\\frac{200}{100}');
  content = content.replace(/\\frac\{100\s*\+\s*100\}\^\{100\}/g, '\\frac{200}{100}');
  content = content.replace(/\{100\}\s*\\right\)\^\{100\}/g, '{100})^{100}');
  content = content.replace(/\^\{100\}\s*\\right\)\^\{/g, '^{100})^{');
  
  // Fix nested bracket and parentheses issues
  content = content.replace(/\\left\[\s*\\left\(\s*\\frac\{100\s*\+\s*100\}/g, '\\left[\\left(\\frac{200}');
  content = content.replace(/(\d+)\s*\+\s*(\d+)\s*\}\{(\d+)/g, '$1 + $2}{$3');
  
  // Fix specific problematic patterns from the image
  content = content.replace(/\\frac\{([^}]+)\}\{([^}]+)\}\{(\d+)\}/g, '\\frac{$1}{$2} \\cdot $3');
  content = content.replace(/\\frac\{([^}]+)\s*\+\s*([^}]+)\}\{\}/g, '\\frac{$1 + $2}{1}');
  
  // Fix broken exponent patterns
  content = content.replace(/\}\{\s*(\d+)\s*\}/g, '}^{$1}');
  content = content.replace(/\^\s*(\d+)\s*-\s*(\d+)/g, '^{$1-$2}');
  
  // Fix text commands that might be broken
  content = content.replace(/textChange/g, '\\text{Change}');
  content = content.replace(/textIncrease/g, '\\text{Increase}');
  content = content.replace(/text([A-Z][a-zA-Z]*)/g, '\\text{$1}');
  
  // Fix left/right brackets and parentheses
  content = content.replace(/(?<!\\)left\[/g, '\\left[');
  content = content.replace(/(?<!\\)right\]/g, '\\right]');
  content = content.replace(/(?<!\\)left\(/g, '\\left(');
  content = content.replace(/(?<!\\)right\)/g, '\\right)');
  
  // Fix times symbol
  content = content.replace(/(?<!\\)times(\d+)/g, '\\times $1');
  content = content.replace(/(\d+)\s*times/g, '$1 \\times');
  
  // Fix percentage calculations and ensure proper math mode
  content = content.replace(/(\d+)\s*%(?!\s*\])/g, '$1\\%');
  
  // Process citations properly (this will be handled again later, but we need to prevent math conflicts)
  content = content.replace(/\[cite_start\]/g, '');
  content = content.replace(/\[cite_end\]/g, '');
  content = content.replace(/\[cite:\s*(\d+(?:,\s*\d+)*)\]/g, '[cite:$1]');
  
  // Fix common mathematical expressions
  content = content.replace(/(\d+)\s*-\s*(\d+)/g, '$1 - $2'); // Ensure spacing in subtraction
  content = content.replace(/\((\d+)\)(\d+)/g, '($1)^{$2}'); // Fix exponentiation patterns
  
  // Fix broken square brackets in math expressions
  content = content.replace(/(\d+)\s*\[\s*(\d+)\s*-\s*(\d+)\s*\]/g, '$1 \\left[$2 - $3\\right]');
  
  // Fix equals signs that might need spacing
  content = content.replace(/(\w+|\d+)=(\w+|\d+)/g, '$1 = $2');

  // Step 4: Handle mathematical expressions that need to be wrapped in math mode
  // Be more conservative and handle specific patterns that are causing issues
  
  // First, fix common malformed patterns before trying to wrap them
  content = content.replace(/(\w+)\s*\\approx\s*(\d+)\s*\\times\s*\(([^)]+)\)/g, '$$$1 \\approx $2 \\times (\\text{$3})$$');
  content = content.replace(/(\w+)\s*\\approx\s*(\d+)\s*\\times\s*([\d.]+)%\s*=\s*([\d.]+)%/g, '$$$1 \\approx $2 \\times $3\\% = $4\\%$$');
  
  // Handle specific problematic percentage formulas early
  content = content.replace(/\\left\[\s*\\left\(\s*\\frac\{100\s*\+\s*100\}\{100\}\s*\\right\)\^\{(\d+)\}\s*-\s*1\s*\\right\]\s*\\times\s*100/g, '**[(200/100)^$1 - 1] × 100**');
  content = content.replace(/\\left\[\s*\\left\(\s*\\frac\{100\s*\+\s*(\w+|\d+)\}\{100\}\s*\\right\)\^\{(\d+)\}\s*-\s*1\s*\\right\]\s*\\times\s*100/g, '**[((100 + $1)/100)^$2 - 1] × 100**');
  
  // Handle percentage change formulas more carefully
  content = content.replace(/(%\s*Change\s+in\s+\w+\s*=\s*\\left\[[\s\S]*?\\right\]\s*\\times\s*100)/g, '$$$$1$$$$');
  content = content.replace(/(%\s*Increase\s+in\s+[\w.]+\s*=\s*\\left\[[\s\S]*?\\right\]\s*\\times\s*100)/g, '$$$$1$$$$');
  
  // Handle simple mathematical expressions with variables
  content = content.replace(/(?<![\$\\`])(\b[a-zA-Z]\s*=\s*\d+(?:\.\d+)?\b)(?![\$\\`])/g, '$$$1$$');
  content = content.replace(/(?<![\$\\`])(\b[a-zA-Z]\s*=\s*\d+\s*and\s*[a-zA-Z]\s*=\s*\d+\b)(?![\$\\`])/g, '$$$1$$');
  
  // Preemptively catch and convert complex expressions that are likely to fail
  content = content.replace(/Increase\s+in\s+[\w.]+\s*=\s*\\left\[[\s\S]*?\\frac\{100\s*\+\s*100\}[\s\S]*?\]/g, 
    (match) => {
      const simplified = match.replace(/\\frac\{100\s*\+\s*100\}\{100\}/g, '(200/100)')
                             .replace(/\\left\[/g, '[')
                             .replace(/\\right\]/g, ']')
                             .replace(/\\left\(/g, '(')
                             .replace(/\\right\)/g, ')')
                             .replace(/\^\{([^}]+)\}/g, '^$1')
                             .replace(/\\times/g, '×');
      return `**${simplified}**`;
    });

  // More aggressive pattern conversion for complex expressions
  content = content.replace(/\\left\[\s*\([^)]*\)\^\{[^}]*\s*-\s*[^}]*\}\s*\\right\]\s*\\times\s*\d+/g, 
    (match) => {
      const simplified = match.replace(/\\left\[/g, '[')
                             .replace(/\\right\]/g, ']')
                             .replace(/\\left\(/g, '(')
                             .replace(/\\right\)/g, ')')
                             .replace(/\^\{([^}]+)\}/g, '^$1')
                             .replace(/\\times/g, '×');
      return `**[${simplified}]**`;
    });
  
  // Convert any remaining complex left/right bracket expressions with exponents
  content = content.replace(/\\left\[[^[\]]*\^\{[^}]*\-[^}]*\}[^[\]]*\\right\]/g, 
    (match) => {
      const simplified = match.replace(/\\left\[/g, '[')
                             .replace(/\\right\]/g, ']')
                             .replace(/\\left\(/g, '(')
                             .replace(/\\right\)/g, ')')
                             .replace(/\^\{([^}]+)\}/g, '^$1')
                             .replace(/\\times/g, '×')
                             .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1/$2)');
      return `**${simplified}**`;
    });
  
  // Handle simple percentage expressions - but be very careful
  content = content.replace(/(?<![\$\\`\]])(\b\d+(?:\.\d+)?\s*%\b)(?![\\`\]])/g, '$$$1$$');
  
  // More conservative pattern matching for complex expressions
  const mathPatterns = [
    // Only wrap clear LaTeX commands that are standalone and simple
    /(?:^|\n\s*)([^$\n]*\\(?:frac|sqrt)\{[^}]*\}[^$\n]*)(?=\s*\n|$)/g,
  ];
  
  mathPatterns.forEach(pattern => {
    content = content.replace(pattern, (match, expr) => {
      // Don't wrap if already in math mode or is a code block
      if (expr.includes('$$') || expr.includes('```') || expr.includes('`')) {
        return match;
      }
      // Only wrap simple LaTeX commands
      if (/\\(?:frac|sqrt)\{[^}]*\}/.test(expr) && !expr.trim().startsWith('$$')) {
        return match.replace(expr, `$$${expr.trim()}$$`);
      }
      return match;
    });
  });

  // Step 5: Escape dollar signs that are likely currency indicators
  content = content.replace(/\$(?=\d)/g, '\\$');

  // Step 6: Restore LaTeX expressions
  content = content.replace(/<<LATEX_(\d+)>>/g, (_, index) => latexExpressions[parseInt(index)]);

  // Step 7: Restore code blocks
  content = content.replace(/<<CODE_BLOCK_(\d+)>>/g, (_, index) => codeBlocks[parseInt(index)]);

  // Step 8: Apply additional processing functions
  content = processSpecialCharacters(content);
  content = processEmojiAndFormatting(content);
  content = processAcademicLists(content);
  content = processTableEnhancements(content);
  content = escapeBrackets(content);
  content = escapeMhchem(content);
  content = cleanupMalformedLatex(content); // Apply cleanup

  // Step 9: Final safety check - convert any remaining problematic expressions to safe fallbacks
  const problematicMathPatterns = [
    /\$\$[^$]*\\frac\{100\s*\+\s*(?:x|\d+)\}[^$]*\$\$/g,  // Complex percentage formulas
    /\$[^$]*\\frac\{100\s*\+\s*(?:x|\d+)\}[^$]*\$/g,       // Inline complex formulas
    /\$\$[^$]*\{100\}[^$]*\\right\)[^$]*\^\{[^$]*\$\$/g,   // Complex expressions with {100}
    /\$[^$]*\{100\}[^$]*\\right\)[^$]*\^\{[^$]*\$/g,       // Inline versions
    /\$\$[^$]*\\left\[\\left\([^$]*100[^$]*\$\$/g,         // Nested brackets with 100
    /\$[^$]*\\left\[\\left\([^$]*100[^$]*\$/g,             // Inline nested brackets
    /\$\$[^$]*\\left\[[^$]*\^\{[^$]*\-[^$]*\}[^$]*\\right\][^$]*\$\$/g,  // Complex bracket expressions with exponents
    /\$[^$]*\\left\[[^$]*\^\{[^$]*\-[^$]*\}[^$]*\\right\][^$]*\$/g,      // Inline versions
    /\$\$[^$]*\\left\[[^$]*\\times[^$]*\$\$/g,             // Complex expressions with times
    /\$[^$]*\\left\[[^$]*\\times[^$]*\$/g,                 // Inline complex times expressions
    /\$\$[^$]*\^\{[^$]*\-[^$]*\}[^$]*\\times[^$]*\$\$/g,  // Exponent minus times patterns
    /\$[^$]*\^\{[^$]*\-[^$]*\}[^$]*\\times[^$]*\$/g,      // Inline versions
  ];

  problematicMathPatterns.forEach(pattern => {
    content = content.replace(pattern, (match) => {
      // Convert to simplified text representation
      const simplified = match
        .replace(/\$\$/g, '')
        .replace(/\$/g, '')
        .replace(/\\frac\{100\s*\+\s*(\w+|\d+)\}\{100\}/g, '((100 + $1)/100)')
        .replace(/\\frac\{(\d+)\s*\+\s*(\d+)\}\{(\d+)\}/g, '(($1 + $2)/$3)')
        .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
        .replace(/\\left\[\s*\\left\(/g, '[[')
        .replace(/\\right\]\s*\\right\)/g, ']]')
        .replace(/\\left\[/g, '[')
        .replace(/\\right\]/g, ']')
        .replace(/\\left\(/g, '(')
        .replace(/\\right\)/g, ')')
        .replace(/\^\{([^}]+)\}/g, '^$1')
        .replace(/\\times/g, '×')
        .replace(/\\text\{([^}]+)\}/g, '$1')
        .replace(/\{(\d+)\}/g, '$1')
        .replace(/\s+/g, ' ');
      
      return `**[${simplified.trim()}]**`;
    });
  });

  // Final safety net: catch any math expressions that are still too complex
  content = content.replace(/\$\$[^$]{50,}\$\$/g, (match) => {
    // If a math expression is very long, it's likely to cause issues
    const simplified = match.replace(/\$\$/g, '')
                           .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
                           .replace(/\\left\[/g, '[')
                           .replace(/\\right\]/g, ']')
                           .replace(/\\left\(/g, '(')
                           .replace(/\\right\)/g, ')')
                           .replace(/\^\{([^}]+)\}/g, '^$1')
                           .replace(/\\times/g, '×')
                           .replace(/\\text\{([^}]+)\}/g, '$1')
                           .replace(/\{(\d+)\}/g, '$1')
                           .substring(0, 100);  // Truncate if too long
    return `**[${simplified}...]**`;
  });

  return content;
}

/**
 * Pre-validates LaTeX content and neutralizes dangerous patterns
 */
function preValidateLatex(content: string): string {
  // Check for patterns that are known to cause infinite loops or parse errors
  const dangerousPatterns = [
    /\\text\{[^}]*\\text\{/,  // Nested \text commands
    /\\frac\{[^}]*\\frac\{/,  // Nested \frac commands
    /\{\\\s*\\\s*[a-zA-Z]/,   // Double backslashes in braces
    /\\[a-zA-Z]+\{\s*\\\s*\\/, // Commands with internal double backslashes
    /\}\s*\^\s*\{\s*\\\s*/,   // Malformed exponents with backslashes
    /\\frac\{[^}]*\{100\}[^}]*\}/,  // Malformed fraction patterns
    /\^\{[^}]*\{100\}[^}]*\}/,      // Malformed exponent patterns
  ];

  // Check for specific error patterns that cause parse failures
  const errorPatterns = [
    /\\frac\{100\s*\+\s*x\}\{100\}\s*\\right\)\^\{/,  // Malformed percentage formula
    /\\left\[\\left\(\\frac\{100\s*\+\s*x\}/,         // Complex nested delimiters
    /\{100\}\s*\\right\)\^\{[^}]*\{100\}/,            // Complex exponent patterns
  ];

  // If any dangerous pattern is found, try to clean it or neutralize it
  for (const pattern of dangerousPatterns) {
    if (pattern.test(content)) {
      console.warn('Dangerous LaTeX pattern detected, attempting to clean:', content.substring(0, 100));
      
      // Convert problematic math to plain text with a warning
      content = content.replace(/\$\$([^$]*(?:nested|dangerous)[^$]*)\$\$/gi, '**[Math expression - formatting issue]**');
      content = content.replace(/\$([^$]*(?:nested|dangerous)[^$]*)\$/gi, '**[Math expression - formatting issue]**');
      
      // If still dangerous after basic cleanup, neutralize completely
      if (dangerousPatterns.some(p => p.test(content))) {
        return content.replace(/\$\$[\s\S]*?\$\$/g, '**[Complex math expression]**')
                     .replace(/\$[^$]*\$/g, '**[Math expression]**');
      }
      break;
    }
  }

  // Check for specific error patterns and fix them
  for (const pattern of errorPatterns) {
    if (pattern.test(content)) {
      console.warn('Complex LaTeX pattern detected, simplifying:', content.substring(0, 100));
      
      // Replace complex percentage formulas with simplified versions
      content = content.replace(/\$\$[^$]*\\frac\{100\s*\+\s*x\}[^$]*\$\$/g, '$$\\left(\\frac{100 + x}{100}\\right)^n - 1$$');
      content = content.replace(/\$[^$]*\\frac\{100\s*\+\s*x\}[^$]*\$/g, '$(\\frac{100 + x}{100})^n - 1$');
      
      break;
    }
  }

  // Additional aggressive check for any expressions that might cause expansion issues
  const expansionRiskyPatterns = [
    /\\left\[[^[\]]*\^\{[^}]*\-[^}]*\}[^[\]]*\\right\]/g,  // Complex bracket expressions with minus in exponent
    /\^\{[^}]*\-[^}]*\}.*\\times/g,                        // Exponent with minus followed by times
    /\\left\[[^[\]]*\\times.*100/g,                        // Left brackets with times and 100
  ];

  expansionRiskyPatterns.forEach(pattern => {
    if (pattern.test(content)) {
      console.warn('Expansion-risky pattern detected, converting to fallback:', content.substring(0, 100));
      content = content.replace(pattern, (match) => {
        const fallback = match.replace(/\$\$/g, '')
                             .replace(/\$/g, '')
                             .replace(/\\left\[/g, '[')
                             .replace(/\\right\]/g, ']')
                             .replace(/\\left\(/g, '(')
                             .replace(/\\right\)/g, ')')
                             .replace(/\^\{([^}]+)\}/g, '^$1')
                             .replace(/\\times/g, '×')
                             .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1/$2)');
        return `**[${fallback}]**`;
      });
    }
  });

  return content;
}

// Keep the old function name for backward compatibility
const preProcessContent = preprocessLaTeX;


// --- HELPER: TEXT LAI CLIPBOARD MA COPY GARNE ---
const copyToClipboard = async (text: string, onCopy: () => void) => {
  try {
    await navigator.clipboard.writeText(text);
    onCopy();
  } catch (err) {
    console.error('Failed to copy text:', err);
    // Purano browsers athawa insecure contexts ko laagi fallback
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      onCopy();
    } catch (fallbackErr) {
      console.error('Fallback copy method failed:', fallbackErr);
    }
    document.body.removeChild(textArea);
  }
};

// --- CUSTOM RENDERER COMPONENTS HARU ---

const CodeBlock: React.FC<MarkdownComponentProps> = React.memo(({ node, inline, className, children }) => {
  const { theme } = useTheme();
  const [isCopied, setIsCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const lang = match ? match[1] : 'text';
  const codeString = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    copyToClipboard(codeString, () => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  if (inline) {
    return (
      <code className="py-0.5 px-1.5 rounded text-sm bg-gray-100 dark:bg-gray-800 text-blue-600 dark:text-blue-400 font-mono">
        {children}
      </code>
    );
  }

  // Code blocks bhitra pass gareko display math handle garne
  if (lang === 'math' || lang === 'latex' || lang === 'tex') {
    return <MathBlock>{codeString}</MathBlock>;
  }

  return (
    <div className="code-block-container relative my-6 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shadow-md bg-gray-900">
      <div className="code-header flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
          {lang}
        </span>
        <button
          onClick={handleCopy}
          className={`copy-button flex items-center gap-1.5 text-xs py-1 px-2 rounded-md transition-all duration-200 ${
            isCopied
              ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 hover:text-blue-500 dark:hover:text-blue-400'
          }`}
          title="Copy to clipboard"
        >
          {isCopied ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
              <span>Copied!</span>
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15V5a2 2 0 012-2h8" /></svg>
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <SyntaxHighlighter
        language={lang}
        style={theme === 'dark' ? vscDarkPlus : coy}
        showLineNumbers={codeString.split('\n').length > 1}
        wrapLines={true}
        customStyle={{
          margin: 0,
          padding: '1rem',
          background: 'transparent',
          fontSize: '0.875rem',
        }}
        codeTagProps={{
          style: {
            fontFamily: '"JetBrains Mono", "Fira Code", monospace',
            lineHeight: 1.6,
          },
        }}
        lineNumberStyle={{
          minWidth: '2.5em',
          paddingRight: '1em',
          textAlign: 'right',
          userSelect: 'none',
          color: theme === 'dark' ? '#6b7280' : '#9ca3af',
        }}
      >
        {codeString}
      </SyntaxHighlighter>
    </div>
  );
});
CodeBlock.displayName = 'CodeBlock';


const MathBlock: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => {
  const [isCopied, setIsCopied] = useState(false);
  const mathSource = String(children);

  const handleCopy = () => {
    copyToClipboard(mathSource, () => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  return (
    <div className="math-block-container relative my-6 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shadow-md bg-white dark:bg-gray-900">
      <div className="math-header flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
          LaTeX Math
        </span>
        <button
          onClick={handleCopy}
          className={`copy-button flex items-center gap-1.5 text-xs py-1 px-2 rounded-md transition-all duration-200 ${
            isCopied
              ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-purple-100 dark:hover:bg-purple-900/50 hover:text-purple-500 dark:hover:text-purple-400'
          }`}
          title="Copy LaTeX source"
        >
          {isCopied ? 'Copied!' : 'Copy LaTeX'}
        </button>
      </div>
      <div className="p-6 overflow-x-auto text-center">
        <div className="katex-display-block">
          {`$$${mathSource}$$`}
        </div>
      </div>
    </div>
  );
});
MathBlock.displayName = 'MathBlock';

const CustomImage: React.FC<React.ImgHTMLAttributes<HTMLImageElement>> = React.memo(({ src, alt, title, ...props }) => {
    const [isZoomed, setIsZoomed] = useState(false);
    return (
        <div className="my-6 text-center">
            <img 
                src={src}
                alt={alt || 'Markdown Image'}
                title={title}
                className="max-w-full h-auto rounded-lg shadow-md hover:shadow-xl transition-all duration-300 cursor-zoom-in mx-auto block"
                onClick={() => setIsZoomed(true)}
                loading="lazy"
                {...props}
            />
            {title && <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 italic">{title}</p>}
            {isZoomed && (
                <div 
                    className="fixed inset-0 z-50 bg-black bg-opacity-80 flex items-center justify-center p-4 cursor-zoom-out animate-fade-in"
                    onClick={() => setIsZoomed(false)}
                >
                    <img src={src} alt={alt || ''} className="max-w-[95vw] max-h-[95vh] object-contain rounded-lg" />
                </div>
            )}
        </div>
    );
});
CustomImage.displayName = 'CustomImage';

// Custom Math Component with Error Handling
const SafeMathRenderer: React.FC<{ content: string; display?: boolean }> = React.memo(({ content, display = false }) => {
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setHasError(false);
    setErrorMessage('');
  }, [content]);

  const handleMathError = (error: any) => {
    console.warn('KaTeX rendering error:', error);
    setHasError(true);
    setErrorMessage(error.message || 'Math rendering error');
  };

  // Check for known problematic patterns and provide fallbacks
  const isProblematicPattern = (text: string): boolean => {
    const problematicPatterns = [
      /\\frac\{100\s*\+\s*(?:x|\d+)\}\{?100?\}?.*\^\{/,  // Complex percentage formulas
      /\\left\[\\left\(.*100.*\^\{.*100/,                // Nested complex expressions
      /\{100\}.*\\right\).*\^\{.*100/,                   // Malformed exponent patterns
      /\\frac\{100\s*\+\s*100\}\{100\}/,                 // Specific failing pattern
      /\\frac\{100\s*\+\s*100\}\^\{100\}/,               // Another failing pattern
      /\{100\}.*\\right\)\^\{100\}/,                     // Pattern with {100})^{100}
      /Expected group after.*at position/,                // KaTeX error messages
      /ParseError/,                                       // General parse errors
      /Too many expansions/,                              // Expansion limit errors
      /infinite loop/,                                    // Infinite loop errors
      /\\left\[.*\^\{.*\-.*\}.*\\right\].*\\times/,      // Complex bracket expressions with exponents and times
      /\^\{.*\-.*\}.*\\times.*100/,                      // Exponent minus times 100 patterns
      /\\left\[.*\(.*\)\^\{.*\-.*\}.*\\right\]/,         // Nested parentheses with exponents
      /\\left\[.*\\frac.*\^\{.*\}.*\\right\]/,           // Fractions with exponents in brackets
    ];
    return problematicPatterns.some(pattern => pattern.test(text));
  };

  // Clean content for fallback display
  const cleanContentForFallback = (text: string): string => {
    return text
      .replace(/\$\$/g, '')
      .replace(/\$/g, '')
      // Handle specific problematic patterns first
      .replace(/\\frac\{100\s*\+\s*100\}\{100\}/g, '(200/100)')
      .replace(/\\frac\{100\s*\+\s*(\w+|\d+)\}\{100\}/g, '((100 + $1)/100)')
      .replace(/\\frac\{(\d+)\s*\+\s*(\d+)\}\{(\d+)\}/g, '(($1 + $2)/$3)')
      // General fraction handling
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
      // Handle nested brackets
      .replace(/\\left\[\s*\\left\(/g, '[[')
      .replace(/\\right\]\s*\\right\)/g, ']]')
      .replace(/\\left\[/g, '[')
      .replace(/\\right\]/g, ']')
      .replace(/\\left\(/g, '(')
      .replace(/\\right\)/g, ')')
      // Handle mathematical symbols
      .replace(/\\times/g, '×')
      .replace(/\\cdot/g, '·')
      .replace(/\\approx/g, '≈')
      .replace(/\\pm/g, '±')
      // Handle text commands
      .replace(/\\text\{([^}]+)\}/g, '$1')
      // Handle exponents
      .replace(/\^\{([^}]+)\}/g, '^$1')
      // Handle percentages
      .replace(/\\%/g, '%')
      // Clean up braces
      .replace(/\{(\d+)\}/g, '$1')
      .replace(/\{([^}]+)\}/g, '$1')
      // Clean up extra spaces
      .replace(/\s+/g, ' ')
      .trim();
  };

  if (hasError || isProblematicPattern(content)) {
    const fallbackContent = cleanContentForFallback(content);
    return (
      <span className="math-fallback" title={`Math expression: ${fallbackContent}`}>
        {fallbackContent}
      </span>
    );
  }

  try {
    return (
      <span className={display ? 'katex-display-safe' : 'katex-inline-safe'}>
        {content}
      </span>
    );
  } catch (error) {
    handleMathError(error);
    const fallbackContent = cleanContentForFallback(content);
    return (
      <span className="math-fallback" title="Math rendering failed">
        {fallbackContent}
      </span>
    );
  }
});
SafeMathRenderer.displayName = 'SafeMathRenderer';

// Error Boundary for Math Rendering
class MathErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.warn('Math rendering error caught by boundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <span className="math-fallback" title={this.state.error?.message || 'Math rendering error'}>
          [Math expression - rendering failed]
        </span>
      );
    }

    return this.props.children;
  }
}

// --- MAIN RENDERER COMPONENT ---
const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  // Memoize the pre-processing of content to avoid re-computing on every render.
  const processedContent = useMemo(() => preProcessContent(content), [content]);

  const components = useMemo(() => ({
    pre: ({ node, ...props }: MarkdownComponentProps) => {
        const childrenArray = React.Children.toArray(props.children);
        const child = childrenArray[0];
        
        if (React.isValidElement(child) && 
            typeof child.props === 'object' && 
            child.props !== null && 
            'className' in child.props && 
            typeof child.props.className === 'string' && 
            child.props.className.includes('language-')) {
            return <CodeBlock node={node} {...(child.props as any)} />;
        }
        return <pre className="p-4 my-4 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-x-auto" {...props} />;
    },
    code: ({ node, inline, className, children, ...props }: MarkdownComponentProps) => {
        const match = /language-(\w+)/.exec(className || '');
        if (inline || !match) {
            if (typeof children === 'string' && children.startsWith('$') && children.endsWith('$')) {
                return <span>{children}</span>; // Let rehype-katex handle it
            }
            return <code className="py-0.5 px-1.5 rounded text-sm bg-gray-100 dark:bg-gray-800 text-blue-600 dark:text-blue-400 font-mono" {...props}>{children}</code>;
        }
        return <CodeBlock node={node} inline={inline} className={className} {...props}>{children}</CodeBlock>;
    },
    div: ({ className, children, ...props }: MarkdownComponentProps) => {
        if (className?.includes('math-display')) {
            const mathContent = React.Children.toArray(children).map(child => (child as any)?.props?.children).join('');
            return <MathBlock>{mathContent}</MathBlock>;
        }
        return <div className={className} {...props}>{children}</div>;
    },
    img: CustomImage,
    h1: ({node, ...props}: MarkdownComponentProps) => <h1 className="text-4xl font-extrabold mt-10 mb-6 pb-3 border-b-2 border-gray-200 dark:border-gray-700" {...props} />,
    h2: ({node, ...props}: MarkdownComponentProps) => <h2 className="text-3xl font-bold mt-8 mb-5 pb-2 border-b border-gray-200 dark:border-gray-700" {...props} />,
    h3: ({node, ...props}: MarkdownComponentProps) => <h3 className="text-2xl font-semibold mt-7 mb-4" {...props} />,
    h4: ({node, ...props}: MarkdownComponentProps) => <h4 className="text-xl font-semibold mt-6 mb-3" {...props} />,
    p: ({node, ...props}: MarkdownComponentProps) => <p className="leading-relaxed my-4" {...props} />,
    a: ({node, ...props}: MarkdownComponentProps) => <a className="text-blue-600 dark:text-blue-400 hover:underline decoration-2 underline-offset-2" target="_blank" rel="noopener noreferrer" {...props} />,
    blockquote: ({node, ...props}: MarkdownComponentProps) => <blockquote className="pl-5 py-2 my-5 border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-gray-700 dark:text-gray-300" {...props} />,
    ul: ({node, ...props}: MarkdownComponentProps) => <ul className="list-disc list-outside pl-6 my-4 space-y-1.5 academic-list" {...props} />,
    ol: ({node, ...props}: MarkdownComponentProps) => <ol className="list-decimal list-outside pl-6 my-4 space-y-1.5 academic-list" {...props} />,
    li: ({node, ...props}: MarkdownComponentProps) => <li className="pl-2 leading-relaxed academic-list-item" {...props} />,
    table: ({node, ...props}: MarkdownComponentProps) => (
      <div className="my-6 overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 academic-table" {...props} />
      </div>
    ),
    thead: ({node, ...props}: MarkdownComponentProps) => <thead className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700" {...props} />,
    th: ({node, ...props}: MarkdownComponentProps) => (
      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b-2 border-gray-200 dark:border-gray-600" {...props} />
    ),
    td: ({node, ...props}: MarkdownComponentProps) => (
      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700 academic-table-cell" {...props} />
    ),
    hr: ({node, ...props}: MarkdownComponentProps) => <hr className="my-8 border-gray-200 dark:border-gray-700" {...props} />,
  }), []);

  const remarkPlugins = [remarkGfm, remarkMath];
  const rehypePlugins: any[] = [
    rehypeRaw,
    rehypeSlug,
    [rehypeAutolinkHeadings, { behavior: 'wrap' }],
    [rehypeKatex, { 
      throwOnError: false, 
      errorColor: '#EF4444',
      strict: false,
      maxExpand: 2000,  // Higher limit like StackEdit for academic content
      maxSize: 2000,    // Higher limit for complex expressions
      trust: false,     // Keep restrictive for security
      output: 'html',   // Force HTML output for compatibility
      fleqn: false,     // Don't force left alignment
      displayMode: false, // Let individual expressions control display mode
      // StackEdit-inspired configuration
      macros: {
          // Essential math operators
          "\\times": "\\times",
          "\\cdot": "\\cdot",
          "\\%": "\\%",
          
          // Vector notation (common in academic content)
          "\\vec": "\\overrightarrow{#1}",
          "\\hat": "\\hat{#1}",
          
          // Greek letters (essential for science/engineering)
          "\\alpha": "\\alpha",
          "\\beta": "\\beta", 
          "\\gamma": "\\gamma",
          "\\delta": "\\delta",
          "\\epsilon": "\\epsilon",
          "\\theta": "\\theta",
          "\\lambda": "\\lambda",
          "\\mu": "\\mu",
          "\\pi": "\\pi",
          "\\rho": "\\rho",
          "\\sigma": "\\sigma",
          "\\tau": "\\tau",
          "\\phi": "\\phi",
          "\\omega": "\\omega",
          
          // Mathematical relations
          "\\approx": "\\approx",
          "\\leq": "\\leq",
          "\\geq": "\\geq",
          "\\neq": "\\neq",
          "\\equiv": "\\equiv",
          "\\propto": "\\propto",
          
          // Common physics/engineering symbols
          "\\nabla": "\\nabla",
          "\\partial": "\\partial",
          "\\infty": "\\infty",
          
          // Text formatting (essential for mixed content)
          "\\text": "\\text{#1}",
          "\\mathrm": "\\mathrm{#1}",
          
          // Unit vectors (physics/engineering)
          "\\ihat": "\\hat{\\imath}",
          "\\jhat": "\\hat{\\jmath}",
          "\\khat": "\\hat{k}",
          
          // Common mathematical sets
          "\\mathbb{R}": "\\mathbb{R}",
          "\\mathbb{N}": "\\mathbb{N}",
          "\\mathbb{Z}": "\\mathbb{Z}",
          "\\mathbb{Q}": "\\mathbb{Q}",
          "\\mathbb{C}": "\\mathbb{C}",
      },
      // Enhanced error handling
      onError: (error: any) => {
        console.warn('KaTeX Error:', error.message);
        // Return a more user-friendly error message
        return `\\text{[Math rendering failed]}`;
      }
  }],
  ];

  return (
    <>
      <style jsx global>{`
        /* Math display styles */
        .prose .math-display {
          display: block;
          overflow-x: auto;
          padding: 1.5em 0;
          font-size: 1.2em;
          text-align: center;
          margin: 1.5em 0;
        }
        
        .prose .math-inline {
          display: inline-block;
          margin: 0 0.1em;
        }
        
        /* KaTeX specific styles */
        .katex-display {
          margin: 1.5em 0 !important;
          text-align: center !important;
          overflow-x: auto;
          overflow-y: hidden;
        }
        
        .katex-display .katex {
          font-size: 1.2em !important;
          text-align: center;
        }
        
        .katex {
          font-size: 1.1em !important;
          line-height: 1.2;
        }
        
        .katex-display-block {
          display: block;
          width: 100%;
          overflow-x: auto;
          text-align: center;
        }
        
        .katex-display-block .katex-display {
          margin: 0 !important;
          text-align: center !important;
        }
        
        /* Fix for fraction rendering */
        .katex .frac-line {
          border-bottom-width: 0.04em;
        }
        
        /* Better spacing for math elements */
        .katex .mord + .mord {
          margin-left: 0.05em;
        }
        
        .katex .mbin {
          margin-left: 0.2222em;
          margin-right: 0.2222em;
        }
        
        .katex .mrel {
          margin-left: 0.2778em;
          margin-right: 0.2778em;
        }
        
        /* Error styling for malformed LaTeX */
        .katex-error {
          color: #dc2626;
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          padding: 2px 6px;
          border-radius: 4px;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: 0.9em;
          display: inline-block;
          margin: 0 2px;
        }
        
        /* Dark mode adjustments */
        .dark .katex-error {
          color: #f87171;
          background-color: #2d1b1b;
          border: 1px solid #7f1d1d;
        }
        
        /* Safe math renderer styles */
        .katex-display-safe {
          display: block;
          text-align: center;
          margin: 1em 0;
        }
        
        .katex-inline-safe {
          display: inline;
          margin: 0 0.1em;
        }
        
        /* Fallback for when KaTeX fails */
        .math-fallback {
          font-family: 'Times New Roman', serif;
          font-style: italic;
          background-color: #fef3c7;
          color: #92400e;
          padding: 3px 6px;
          border-radius: 4px;
          border: 1px solid #fbbf24;
          display: inline-block;
          margin: 0 2px;
          font-size: 0.95em;
          line-height: 1.2;
        }
        
        .dark .math-fallback {
          background-color: #451a03;
          color: #fbbf24;
          border-color: #92400e;
        }
        
        /* Improved fallback hover state */
        .math-fallback:hover {
          background-color: #fde68a;
          transform: none;
          cursor: help;
        }
        
        .dark .math-fallback:hover {
          background-color: #78350f;
        }
        
        /* Academic table styling */
        .academic-table {
          font-family: system-ui, -apple-system, sans-serif;
          border-collapse: separate;
          border-spacing: 0;
        }
        
        .academic-table-cell {
          vertical-align: top;
          line-height: 1.6;
        }
        
        .academic-table-cell strong {
          font-weight: 600;
          color: #1f2937;
        }
        
        .dark .academic-table-cell strong {
          color: #f9fafb;
        }
        
        /* Enhanced table hover effects */
        .academic-table tbody tr:hover {
          background-color: #f8fafc;
          transition: background-color 0.2s ease;
        }
        
        .dark .academic-table tbody tr:hover {
          background-color: #374151;
        }
        
        /* Special character styling */
        .prose .special-char {
          font-weight: 500;
          color: #6366f1;
        }
        
        .dark .prose .special-char {
          color: #818cf8;
        }
        
        /* Enhanced list styling for academic content */
        .prose ul li::marker {
          color: #6366f1;
          font-weight: bold;
        }
        
        .prose ol li::marker {
          color: #6366f1;
          font-weight: bold;
        }
        
        .dark .prose ul li::marker {
          color: #818cf8;
        }
        
        .dark .prose ol li::marker {
          color: #818cf8;
        }
        
        /* Academic list enhancements */
        .academic-list {
          margin: 1rem 0;
        }
        
        .academic-list-item {
          margin: 0.5rem 0;
          padding-left: 0.5rem;
        }
        
        .academic-list-item strong {
          color: #1f2937;
          font-weight: 600;
        }
        
        .dark .academic-list-item strong {
          color: #f9fafb;
        }
        
        /* Special formatting for academic keywords */
        .academic-list-item:has(strong:first-child) {
          border-left: 2px solid #e5e7eb;
          padding-left: 1rem;
          margin-left: -0.5rem;
          background: linear-gradient(90deg, #f8fafc 0%, transparent 100%);
          border-radius: 0 4px 4px 0;
        }
        
        .dark .academic-list-item:has(strong:first-child) {
          border-left-color: #374151;
          background: linear-gradient(90deg, #1f2937 0%, transparent 100%);
        }
        
        /* Enhanced nested list styling */
        .academic-list .academic-list {
          margin-left: 1rem;
          margin-top: 0.5rem;
          margin-bottom: 0.5rem;
        }
        
        .academic-list .academic-list li::marker {
          content: "◦ ";
          color: #9ca3af;
        }
        
        .dark .academic-list .academic-list li::marker {
          color: #6b7280;
        }
        
        /* Enhanced blockquote for academic content */
        .prose blockquote {
          border-left: 4px solid #6366f1;
          background: linear-gradient(90deg, #f1f5f9 0%, transparent 100%);
          margin: 1.5em 0;
          padding: 1em 1.5em;
          border-radius: 0 8px 8px 0;
          position: relative;
        }
        
        .dark .prose blockquote {
          border-left-color: #818cf8;
          background: linear-gradient(90deg, #1e293b 0%, transparent 100%);
        }
        
        .prose blockquote::before {
          content: '"';
          font-size: 3em;
          color: #6366f1;
          position: absolute;
          left: 0.5em;
          top: 0;
          line-height: 1;
          opacity: 0.3;
        }
        
        .dark .prose blockquote::before {
          color: #818cf8;
        }
        
        /* Formula highlighting */
        .prose .formula-highlight {
          background: linear-gradient(120deg, #fef3c7 0%, #fde68a 100%);
          padding: 2px 6px;
          border-radius: 4px;
          border: 1px solid #f59e0b;
          display: inline-block;
          margin: 2px;
        }
        
        .dark .prose .formula-highlight {
          background: linear-gradient(120deg, #451a03 0%, #78350f 100%);
          border-color: #d97706;
        }
        
        /* Academic heading enhancements */
        .prose h1 {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          position: relative;
        }
        
        .prose h2 {
          color: #1e40af;
          position: relative;
        }
        
        .prose h2::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 0;
          width: 60px;
          height: 3px;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          border-radius: 2px;
        }
        
        .dark .prose h2 {
          color: #60a5fa;
        }
        
        .prose h3 {
          color: #1d4ed8;
          border-left: 4px solid #3b82f6;
          padding-left: 12px;
          margin-left: -16px;
        }
        
        .dark .prose h3 {
          color: #93c5fd;
          border-left-color: #60a5fa;
        }
        
        /* Enhanced code styling for academic content */
        .prose code {
          background: linear-gradient(120deg, #f1f5f9 0%, #e2e8f0 100%);
          border: 1px solid #cbd5e1;
          font-family: 'JetBrains Mono', 'Fira Code', 'SF Mono', monospace;
          font-weight: 500;
        }
        
        .dark .prose code {
          background: linear-gradient(120deg, #1e293b 0%, #334155 100%);
          border-color: #475569;
        }
        
        /* Emoji and special character enhancements */
        .prose .emoji {
          font-size: 1.2em;
          vertical-align: middle;
          display: inline-block;
          margin: 0 2px;
        }
        
        /* Vector notation styling */
        .katex .overrightarrow {
          font-weight: bold;
        }
        
        /* Physics/Engineering symbol styling */
        .prose .physics-symbol {
          font-style: italic;
          font-weight: 500;
          color: #7c3aed;
        }
        
        .dark .prose .physics-symbol {
          color: #a78bfa;
        }
        
        /* Table cell content alignment */
        .prose .center-align {
          text-align: center;
        }
        
        .prose .right-align {
          text-align: right;
        }
        
        .prose .left-align {
          text-align: left;
        }
        
        /* Responsive improvements for academic content */
        @media (max-width: 768px) {
          .academic-table {
            font-size: 0.875rem;
          }
          
          .academic-table th,
          .academic-table td {
            padding: 8px 12px;
          }
          
          .prose h1 {
            font-size: 2rem;
          }
          
          .prose h2 {
            font-size: 1.5rem;
          }
          
          .prose h3 {
            font-size: 1.25rem;
          }
        }
        
        /* Print styles for academic content */
        @media print {
          .academic-table {
            border-collapse: collapse;
            border: 1px solid #000;
          }
          
          .academic-table th,
          .academic-table td {
            border: 1px solid #000;
            padding: 4px 8px;
          }
          
          .prose blockquote {
            border-left: 2px solid #000;
            background: none;
          }
          
          .citation {
            color: #000 !important;
            background: none !important;
            border: 1px solid #000 !important;
          }
        }
        
        /* Responsive math */
        @media (max-width: 768px) {
          .katex-display {
            font-size: 0.9em;
            margin: 1em 0;
          }
          
          .katex-display-block {
            overflow-x: auto;
            padding: 0 0.5em;
          }
        }
        
        /* Citation styling */
        .prose .citation {
          font-size: 0.8em;
          color: #6366f1;
          background-color: #f1f5f9;
          padding: 2px 6px;
          border-radius: 4px;
          margin: 0 2px;
          font-weight: 500;
          border: 1px solid #e2e8f0;
          display: inline-block;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        
        .prose .citation:hover {
          background-color: #e2e8f0;
          transform: translateY(-1px);
          box-shadow: 0 2px 4px rgba(99, 102, 241, 0.2);
        }
        
        .dark .prose .citation {
          color: #818cf8;
          background-color: #1e293b;
          border: 1px solid #334155;
        }
        
        .dark .prose .citation:hover {
          background-color: #334155;
          box-shadow: 0 2px 4px rgba(129, 140, 248, 0.2);
        }
        
        /* Improved code block styling */
        .prose pre {
          position: relative;
        }
        
        /* Animation styles */
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
        
        /* Math block container improvements */
        .math-block-container .katex-display {
          margin: 0 !important;
          padding: 0.5em 0;
        }
        
        /* Ensure proper text alignment in math */
        .katex .text {
          font-family: "KaTeX_Main", "Times New Roman", serif;
        }
        
        /* Fix for subscripts and superscripts */
        .katex .vlist-t {
          vertical-align: baseline;
        }
        
        /* Better handling of large expressions */
        .katex-display .katex > .katex-html {
          max-width: 100%;
          overflow-x: auto;
        }
      `}</style>
      
      <MathErrorBoundary>
        <div className={`markdown-renderer prose dark:prose-invert prose-blue max-w-none ${className}`}>
          <ReactMarkdown
            remarkPlugins={remarkPlugins}
            rehypePlugins={rehypePlugins}
            components={components}
          >
            {processedContent}
          </ReactMarkdown>
        </div>
      </MathErrorBoundary>
    </>
  );
};

export default React.memo(MarkdownRenderer);

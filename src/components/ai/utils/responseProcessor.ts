/**
 * AI Response Processor
 * 
 * AI response lai ramro sanga format garne ra paragraph breaks
 * ra markdown rendering milaaune utilities haru.
 */

/**
 * AI response chunk lai ramro formatting ko laagi process garne
 */
export const processResponseChunk = (previousText: string, newChunk: string): string => {
  // Khali chunks ko laagi processing skip garne
  if (!newChunk) return previousText;
  
  // Chunk space bata suru huncha ra previous text newline ma sakiyeko cha bhane, space hataune
  if (newChunk.startsWith(' ') && previousText.endsWith('\n')) {
    newChunk = newChunk.trimStart();
  }
  
  // Math notation ($$ or $) bhayeko chunks lai modify nagarne
  if (newChunk.includes('$$') || 
      (newChunk.includes('$') && !newChunk.includes('\n$')) ||
      previousText.endsWith('$')) {
    return previousText + newChunk;
  }
  
  // Code blocks bhitra bhayeko chunks lai modify nagarne
  const fenceCount = (previousText.match(/```/g) || []).length;
  const insideCodeFence = fenceCount % 2 === 1; // odd => currently inside code fence
  if (insideCodeFence) {
    return previousText + newChunk;
  }
  
  // Paragraph breaks lai preserve garne
  if (newChunk.includes('\n\n')) {
    return previousText + newChunk;
  }
  
  // Chunk ma newline haru bhaye pani streaming ko belama as-is append garne
  if (newChunk.includes('\n')) {
    return previousText + newChunk;
  }
  
  return previousText + newChunk;
};

/**
 * Complete AI response lai ramro markdown rendering ko laagi process garne
 * processResponseChunk ko same logic use garne
 */
export const processCompleteResponse = (response: string): string => {
  if (!response) return '';
  
  // processResponseChunk ko exact same logic use garne
  const processedText = '';
  
  // Chunk space bata suru huncha ra previous text newline ma sakiyeko cha bhane, space hataune
  if (response.startsWith(' ') && processedText.endsWith('\n')) {
    response = response.trimStart();
  }
  
  // Math notation ($$ or $) bhayeko response lai modify nagarne
  if (response.includes('$$') || 
      (response.includes('$') && !response.includes('\n$')) ||
      processedText.endsWith('$')) {
    return processedText + response;
  }
  
  // Code blocks bhitra bhayeko response lai modify nagarne
  const fenceCount = (response.match(/```/g) || []).length;
  const hasCodeFence = fenceCount > 0;
  if (hasCodeFence) {
    return processedText + response;
  }
  
  // Paragraph breaks lai preserve garne
  if (response.includes('\n\n')) {
    return processedText + response;
  }
  
  // Response ma newline haru bhaye pani as-is return garne
  if (response.includes('\n')) {
    return processedText + response;
  }
  
  return (processedText + response).trim();
};

/**
 * AI responses bata common errors lai clean garne
 */
export const cleanErrorPatterns = (response: string): string => {
  // Clean garne sabai error patterns haru define garne
  const errorPatterns = [
    /Install or update .+curl_cffi.+/g,
    /requires payment or credits/g,
    /dir is not readable/g, 
    /This model requires payment/g,
    /package \| pip install/g,
    /Analyzing selection\.\.\./g,
    /AI is working on it/g,
    /Expanding on selection\.\.\./g,
    /Certainly! Let's dive into/g,
    /Processing your request\. This may take a moment\.\.\./g
  ];
  
  // Sabai cleanup patterns lai apply garne
  let cleanedContent = response;
  errorPatterns.forEach(pattern => {
    cleanedContent = cleanedContent.replace(pattern, '');
  });
  
  return cleanedContent;
};
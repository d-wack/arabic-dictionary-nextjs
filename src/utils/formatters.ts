/**
 * Utility functions for formatting dictionary data
 */

import type { PartOfSpeech, UsageFrequency } from '../types';

/**
 * Format part of speech for display
 */
export function formatPartOfSpeech(pos: PartOfSpeech): string {
  const map: Record<PartOfSpeech, string> = {
    noun: 'Noun',
    verb: 'Verb',
    adjective: 'Adjective',
    adverb: 'Adverb',
    preposition: 'Preposition',
    interjection: 'Interjection',
    conjunction: 'Conjunction',
    pronoun: 'Pronoun',
    determiner: 'Determiner',
  };
  
  return map[pos] || pos;
}

/**
 * Format usage frequency for display
 */
export function formatUsageFrequency(usage: UsageFrequency): string {
  const map: Record<UsageFrequency, string> = {
    daily: 'Daily use',
    regularly: 'Regular use',
    occasionally: 'Occasional use',
    rarely: 'Rare use',
  };
  
  return map[usage] || usage;
}

/**
 * Get color class for usage frequency
 */
export function getUsageColor(usage: UsageFrequency): string {
  const map: Record<UsageFrequency, string> = {
    daily: 'text-green-600 dark:text-green-400',
    regularly: 'text-blue-600 dark:text-blue-400',
    occasionally: 'text-yellow-600 dark:text-yellow-400',
    rarely: 'text-gray-600 dark:text-gray-400',
  };
  
  return map[usage] || 'text-gray-600';
}

/**
 * Get icon for part of speech
 */
export function getPartOfSpeechIcon(pos: PartOfSpeech): string {
  const map: Record<PartOfSpeech, string> = {
    noun: '📖',
    verb: '⚡',
    adjective: '🎨',
    adverb: '📍',
    preposition: '🔗',
    interjection: '❗',
    conjunction: '➕',
    pronoun: '👤',
    determiner: '🎯',
  };
  
  return map[pos] || '📝';
}

/**
 * Format word form type for display
 */
export function formatWordFormType(form: string): string {
  const map: Record<string, string> = {
    s: 'Singular',
    pl: 'Plural',
    inf: 'Infinitive',
    p: 'Past',
    pass: 'Passive',
    m: 'Masculine',
    f: 'Feminine',
    pres: 'Present',
    fut: 'Future',
  };
  
  return map[form] || form;
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

/**
 * Check if string is Arabic
 */
export function isArabic(text: string): boolean {
  const arabicRegex = /[\u0600-\u06FF]/;
  return arabicRegex.test(text);
}

/**
 * Sanitize HTML (for search highlighting)
 */
export function sanitizeHTML(html: string): string {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
}

/**
 * Parse highlighted text from API response
 */
export function parseHighlightedText(text: string): React.ReactNode {
  // Simple implementation - can be enhanced
  return text;
}

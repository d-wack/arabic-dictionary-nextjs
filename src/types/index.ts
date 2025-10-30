/**
 * Type definitions for Arabic Dictionary component
 * Based on Meilisearch API response structure
 */

/**
 * Part of speech classification
 */
export type PartOfSpeech = 
  | 'noun' 
  | 'verb' 
  | 'adjective' 
  | 'adverb' 
  | 'preposition' 
  | 'interjection' 
  | 'conjunction'
  | 'pronoun'
  | 'determiner';

/**
 * Usage frequency indicators
 */
export type UsageFrequency = 
  | 'daily' 
  | 'regularly' 
  | 'occasionally' 
  | 'rarely';

/**
 * Word form information (singular, plural, verb tenses, etc.)
 */
export interface WordForm {
  pr: string;           // Pronunciation
  tr: string;           // Transliteration
  arabic: string;       // Arabic text
  form: string;         // Form type (s, pl, inf, p, pass, m, f, etc.)
  sound_id: string;     // Audio file ID
}

/**
 * Similar word object (v2 API returns full objects)
 */
export interface SimilarWord {
  id: string;
  english: string;
  arabic: string;
  phonetic: string;
  partOfSpeech: PartOfSpeech;
  usage: UsageFrequency;
  soundFile: string;
}

/**
 * Complete dictionary entry
 */
export interface DictionaryEntry {
  id: string;
  english: string;
  arabic: string;
  phonetic: string;
  partOfSpeech: PartOfSpeech;
  notes: string;
  thesaurus: string;
  usage: UsageFrequency;
  soundFile: string;
  meaningIds: string[];
  similarWords: SimilarWord[] | string[]; // v2 API returns full objects, v1 returns IDs
  forms: WordForm[];
  root?: string;
  examples?: string[];
  language?: string; // Added in v2 API, required in v3
  englishTranslation?: SimilarWord[]; // Added in v2 API for Arabic searches
  // V3 API Picture fields
  pictureUrl?: string;
  pictureAlt?: string;
  pictureCaption?: string;
  pictureAddedAt?: string;
  pictureUpdatedAt?: string;
  pictureRemovedAt?: string;
  
  // Timestamps
  createdAt?: string;
  updatedAt?: string;
  
  // Helper field for Arabic audio (populated from linked Arabic word in v3 API)
  arabicSoundFile?: string;
  
  _formatted?: Partial<DictionaryEntry>; // Search highlighting
}

/**
 * Search API response (V3 API with backward compatibility)
 */
export interface SearchResponse {
  query: string;
  // V3 format
  englishWords: DictionaryEntry[];
  arabicWords: DictionaryEntry[];
  totalWords?: number; // V3 actual field
  totalResults?: number; // Keep for compatibility
  processingTimeMs: number;
  // Legacy v2 fields for backward compatibility
  hits?: DictionaryEntry[];
  totalHits?: number;
}

/**
 * API statistics response
 */
export interface APIStats {
  numberOfDocuments: number;
  isIndexing: boolean;
  fieldDistribution: Record<string, number>;
}

/**
 * API configuration
 */
export interface APIConfig {
  baseUrl: string;
  timeout?: number;
}

/**
 * Search options
 */
export interface SearchOptions {
  limit?: number;
  offset?: number;
  filter?: string;
}

/**
 * Component theme options
 */
export type Theme = 'light' | 'dark' | 'auto';

/**
 * Component display mode
 */
export type DisplayMode = 'standalone' | 'integrated';

/**
 * Main component props
 */
export interface ArabicDictionaryProps {
  // API configuration
  apiUrl?: string; // Default: 'http://192.168.4.54:3001'
  
  // Visibility control (for integrated mode)
  isVisible?: boolean; // Control show/hide state externally
  onClose?: () => void; // Callback when user closes dictionary
  
  // Callbacks
  onWordSelect?: (entry: DictionaryEntry) => void;
  onAudioPlay?: (soundFile: string) => void;
  onError?: (error: Error) => void;
  
  // Display options
  resultsPerPage?: number; // Default: 20
  showPhonetics?: boolean; // Default: true
  showWordForms?: boolean; // Default: true
  showThesaurus?: boolean; // Default: true
  highlightSearchTerms?: boolean; // Default: true
  
  // Audio options
  enableAudio?: boolean; // Default: true
  audioVolume?: number; // Default: 0.8 (0-1)
  autoPlayAudio?: boolean; // Default: false
  
  // Styling
  className?: string;
  theme?: Theme; // Default: 'auto'
  compact?: boolean; // Default: false (compact view for integration)
  
  // Integration mode
  mode?: DisplayMode; // Default: 'standalone'
  initialQuery?: string;
  showCloseButton?: boolean; // Default: true in integrated mode
}

/**
 * Search bar component props
 */
export interface DictionarySearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  autoFocus?: boolean;
  debounceMs?: number;
  initialQuery?: string;
  className?: string;
}

/**
 * Dictionary entry component props
 */
export interface DictionaryEntryProps {
  entry: DictionaryEntry;
  onAudioPlay?: (soundFile: string) => void;
  onWordSelect?: (entry: DictionaryEntry) => void;
  expandForms?: boolean;
  showWordForms?: boolean;
  showThesaurus?: boolean;
  showPhonetics?: boolean;
  highlightTerms?: boolean;
  enableAudio?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Results component props
 */
export interface DictionaryResultsProps {
  results: DictionaryEntry[];
  totalResults: number;
  query: string;
  isLoading: boolean;
  error: Error | null;
  onEntrySelect?: (entry: DictionaryEntry) => void;
  onAudioPlay?: (soundFile: string) => void;
  currentPage: number;
  resultsPerPage: number;
  onPageChange: (page: number) => void;
  showPhonetics?: boolean;
  showWordForms?: boolean;
  showThesaurus?: boolean;
  highlightSearchTerms?: boolean;
  enableAudio?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Audio player hook return type
 */
export interface UseAudioPlayerReturn {
  play: (soundFile: string) => Promise<void>;
  pause: () => void;
  stop: () => void;
  isPlaying: boolean;
  currentFile: string | null;
  volume: number;
  setVolume: (volume: number) => void;
  error: Error | null;
}

/**
 * Dictionary search hook return type
 */
export interface UseDictionarySearchReturn {
  query: string;
  setQuery: (query: string) => void;
  results: DictionaryEntry[];
  totalResults: number;
  isLoading: boolean;
  error: Error | null;
  search: (searchQuery: string) => Promise<void>;
  clearResults: () => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  resultsPerPage: number;
}

/**
 * API error response
 */
export interface APIError extends Error {
  status?: number;
  statusText?: string;
}

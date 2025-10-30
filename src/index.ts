/**
 * @dwack1234/arabic-dictionary-nextjs
 * Arabic-English dictionary component for Next.js with audio pronunciations
 */

// Main component
export { ArabicDictionary } from './components/ArabicDictionary';

// Sub-components (for custom implementations)
export {
  DictionarySearchBar,
  DictionaryEntry,
  DictionaryResults,
} from './components';

// Hooks
export { useDictionarySearch, useAudioPlayer } from './hooks';

// Types
export type {
  DictionaryEntry as DictionaryEntryType,
  SearchResponse,
  WordForm,
  PartOfSpeech,
  UsageFrequency,
  ArabicDictionaryProps,
  DictionarySearchBarProps,
  DictionaryEntryProps,
  DictionaryResultsProps,
  UseDictionarySearchReturn,
  UseAudioPlayerReturn,
  APIConfig,
  SearchOptions,
  Theme,
  DisplayMode,
} from './types';

// Utilities and API client
export { DictionaryAPIClient, defaultAPIClient, api } from './utils/api';
export {
  formatPartOfSpeech,
  formatUsageFrequency,
  getUsageColor,
  getPartOfSpeechIcon,
  formatWordFormType,
  truncateText,
  debounce,
  isArabic,
} from './utils/formatters';

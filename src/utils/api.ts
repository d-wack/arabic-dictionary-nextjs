/**
 * API Client for Arabic Dictionary Meilisearch API
 * Handles all HTTP requests to the dictionary backend
 */

import type {
  APIConfig,
  SearchResponse,
  DictionaryEntry,
  APIStats,
  SearchOptions,
  APIError,
} from '../types';

const DEFAULT_CONFIG: APIConfig = {
  baseUrl: 'http://192.168.4.54:3001',
  timeout: 5000,
};

/**
 * Create an API error with additional context
 */
function createAPIError(message: string, status?: number, statusText?: string): APIError {
  const error = new Error(message) as APIError;
  error.status = status;
  error.statusText = statusText;
  return error;
}

/**
 * Perform fetch with timeout
 */
async function fetchWithTimeout(url: string, options: RequestInit = {}, timeout: number = 5000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw createAPIError('Request timeout', 408, 'Request Timeout');
    }
    throw error;
  }
}

/**
 * API Client class
 */
export class DictionaryAPIClient {
  private config: APIConfig;

  constructor(config: Partial<APIConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Update API configuration
   */
  setConfig(config: Partial<APIConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get current API configuration
   */
  getConfig(): APIConfig {
    return { ...this.config };
  }

  /**
   * Check API health
   */
  async checkHealth(): Promise<{ status: string; timestamp: string }> {
    const url = `${this.config.baseUrl}/health`;
    
    try {
      const response = await fetchWithTimeout(url, {}, this.config.timeout);
      
      if (!response.ok) {
        throw createAPIError(
          `Health check failed: ${response.statusText}`,
          response.status,
          response.statusText
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw createAPIError(`Health check failed: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Get API statistics
   */
  async getStats(): Promise<APIStats> {
    const url = `${this.config.baseUrl}/api/stats`;
    
    try {
      const response = await fetchWithTimeout(url, {}, this.config.timeout);
      
      if (!response.ok) {
        throw createAPIError(
          `Failed to fetch stats: ${response.statusText}`,
          response.status,
          response.statusText
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw createAPIError(`Failed to fetch stats: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Search dictionary entries
   */
  async search(query: string, options: SearchOptions = {}): Promise<SearchResponse> {
    const { limit = 20, offset = 0, filter } = options;
    
    const params = new URLSearchParams({
      q: query,
      limit: limit.toString(),
      offset: offset.toString(),
    });

    if (filter) {
      params.append('filter', filter);
    }

    const url = `${this.config.baseUrl}/api/v3/search?${params.toString()}`;
    
    console.log('🔍 [DictionaryAPI] Search Request (v3):', {
      query,
      url,
      options,
      params: Object.fromEntries(params.entries()),
    });
    
    try {
      const startTime = Date.now();
      const response = await fetchWithTimeout(url, {}, this.config.timeout);
      const duration = Date.now() - startTime;
      
      console.log('📡 [DictionaryAPI] Response received:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        duration: `${duration}ms`,
        headers: {
          'content-type': response.headers.get('content-type'),
          'content-length': response.headers.get('content-length'),
        },
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ [DictionaryAPI] Search failed:', {
          status: response.status,
          statusText: response.statusText,
          errorBody: errorText,
        });
        throw createAPIError(
          `Search failed: ${response.statusText}`,
          response.status,
          response.statusText
        );
      }

      const data: SearchResponse = await response.json();
        
        // V3 API returns englishWords and arabicWords separately
        // Create a map of Arabic words by their ID for quick lookup
        const arabicWordsMap = new Map(
          (data.arabicWords || []).map(word => [word.id, word])
        );
        
        // Enhance English words with Arabic sound files from linked words
        const enhancedEnglishWords = (data.englishWords || []).map(engWord => {
          // Find the linked Arabic word via meaningIds
          const linkedArabicId = engWord.meaningIds?.[0];
          const linkedArabicWord = linkedArabicId ? arabicWordsMap.get(linkedArabicId) : null;
          
          return {
            ...engWord,
            arabicSoundFile: linkedArabicWord?.soundFile || engWord.soundFile,
          };
        });
        
        // Combine enhanced English words with Arabic words
        const allWords = [
          ...enhancedEnglishWords,
          ...(data.arabicWords || [])
        ];
        
        console.log('✅ [DictionaryAPI] Search successful (v3):', {
          englishWordsCount: data.englishWords?.length || 0,
          arabicWordsCount: data.arabicWords?.length || 0,
          totalResults: (data as any).totalWords || data.totalResults || 0,
          processingTime: data.processingTimeMs,
          query: data.query,
          cacheStatus: (data as any)._cache || 'N/A',
        });
        
        // Log first result to see structure
        if (allWords.length > 0) {
          console.log('📝 [DictionaryAPI] First result sample:', {
            id: allWords[0].id,
            english: allWords[0].english,
            arabic: allWords[0].arabic,
            phonetic: allWords[0].phonetic,
            partOfSpeech: allWords[0].partOfSpeech,
            hasArabic: !!allWords[0].arabic,
            language: allWords[0].language,
            hasPicture: !!allWords[0].pictureUrl,
            similarWordsCount: allWords[0].similarWords?.length || 0,
            hasSimilarWordsObjects: Array.isArray(allWords[0].similarWords) && 
              allWords[0].similarWords.length > 0 && 
              typeof allWords[0].similarWords[0] === 'object',
          });
        }
        
        // V3 API uses totalWords instead of totalResults
        const totalCount = (data as any).totalWords || data.totalResults || allWords.length;
        
        // Return in legacy format for backward compatibility with existing code
        return {
          hits: allWords,
          totalHits: totalCount,
          query: data.query,
          processingTimeMs: data.processingTimeMs,
          // Also include new format
          englishWords: data.englishWords,
          arabicWords: data.arabicWords,
          totalResults: totalCount,
        };
    } catch (error) {
      console.error('💥 [DictionaryAPI] Search error:', error);
      if (error instanceof Error) {
        throw createAPIError(`Search failed: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Get all words (paginated)
   */
  async getWords(options: SearchOptions = {}): Promise<{ results: DictionaryEntry[]; total: number }> {
    const { limit = 20, offset = 0, filter } = options;
    
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    });

    if (filter) {
      params.append('filter', filter);
    }

    const url = `${this.config.baseUrl}/api/words?${params.toString()}`;
    
    try {
      const response = await fetchWithTimeout(url, {}, this.config.timeout);
      
      if (!response.ok) {
        throw createAPIError(
          `Failed to fetch words: ${response.statusText}`,
          response.status,
          response.statusText
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw createAPIError(`Failed to fetch words: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Get a single word by ID
   */
  async getWord(id: string): Promise<DictionaryEntry> {
    const url = `${this.config.baseUrl}/api/words/${id}`;
    
    try {
      const response = await fetchWithTimeout(url, {}, this.config.timeout);
      
      if (!response.ok) {
        throw createAPIError(
          `Failed to fetch word: ${response.statusText}`,
          response.status,
          response.statusText
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw createAPIError(`Failed to fetch word: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Get audio file URL
   */
  getAudioUrl(filename: string): string {
    return `${this.config.baseUrl}/api/media/${filename}`;
  }

  /**
   * Fetch audio file as blob
   */
  async getAudioBlob(filename: string): Promise<Blob> {
    const url = this.getAudioUrl(filename);
    
    try {
      const response = await fetchWithTimeout(url, {}, this.config.timeout);
      
      if (!response.ok) {
        throw createAPIError(
          `Failed to fetch audio: ${response.statusText}`,
          response.status,
          response.statusText
        );
      }

      return await response.blob();
    } catch (error) {
      if (error instanceof Error) {
        throw createAPIError(`Failed to fetch audio: ${error.message}`);
      }
      throw error;
    }
  }
}

/**
 * Default API client instance
 */
export const defaultAPIClient = new DictionaryAPIClient();

/**
 * Utility functions for direct API access
 */
export const api = {
  /**
   * Search dictionary
   */
  search: (query: string, options?: SearchOptions, apiUrl?: string) => {
    const client = apiUrl ? new DictionaryAPIClient({ baseUrl: apiUrl }) : defaultAPIClient;
    return client.search(query, options);
  },

  /**
   * Get word by ID
   */
  getWord: (id: string, apiUrl?: string) => {
    const client = apiUrl ? new DictionaryAPIClient({ baseUrl: apiUrl }) : defaultAPIClient;
    return client.getWord(id);
  },

  /**
   * Get statistics
   */
  getStats: (apiUrl?: string) => {
    const client = apiUrl ? new DictionaryAPIClient({ baseUrl: apiUrl }) : defaultAPIClient;
    return client.getStats();
  },

  /**
   * Get audio URL
   */
  getAudioUrl: (filename: string, apiUrl?: string) => {
    const client = apiUrl ? new DictionaryAPIClient({ baseUrl: apiUrl }) : defaultAPIClient;
    return client.getAudioUrl(filename);
  },

  /**
   * Check health
   */
  checkHealth: (apiUrl?: string) => {
    const client = apiUrl ? new DictionaryAPIClient({ baseUrl: apiUrl }) : defaultAPIClient;
    return client.checkHealth();
  },
};

/**
 * Custom hook for dictionary search functionality
 */

'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { DictionaryAPIClient } from '../utils/api';
import type {
  UseDictionarySearchReturn,
  DictionaryEntry,
  APIError,
  SearchOptions,
} from '../types';
import { debounce } from '../utils/formatters';

interface UseDictionarySearchOptions {
  apiUrl?: string;
  debounceMs?: number;
  resultsPerPage?: number;
  autoSearch?: boolean;
}

export function useDictionarySearch(
  options: UseDictionarySearchOptions = {}
): UseDictionarySearchReturn {
  const {
    apiUrl = 'http://192.168.4.54:3001',
    debounceMs = 300,
    resultsPerPage = 20,
    autoSearch = false,
  } = options;

  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<DictionaryEntry[]>([]);
  const [totalResults, setTotalResults] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<APIError | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const apiClientRef = useRef<DictionaryAPIClient>(
    new DictionaryAPIClient({ baseUrl: apiUrl })
  );

  // Update API client if URL changes
  useEffect(() => {
    apiClientRef.current.setConfig({ baseUrl: apiUrl });
  }, [apiUrl]);

  /**
   * Perform search
   */
  const search = useCallback(
    async (searchQuery: string) => {
      console.log('🔎 [useDictionarySearch] search() called:', {
        searchQuery,
        currentPage,
        resultsPerPage,
        trimmed: searchQuery.trim(),
      });

      if (!searchQuery.trim()) {
        console.log('⚠️ [useDictionarySearch] Empty query, clearing results');
        setResults([]);
        setTotalResults(0);
        setError(null);
        return;
      }

      console.log('⏳ [useDictionarySearch] Starting search...');
      setIsLoading(true);
      setError(null);

      try {
        const offset = (currentPage - 1) * resultsPerPage;
        const searchOptions: SearchOptions = {
          limit: resultsPerPage,
          offset,
        };

        console.log('📤 [useDictionarySearch] Calling API client with:', { searchQuery, searchOptions });
        const response = await apiClientRef.current.search(searchQuery, searchOptions);

        // V3 API compatibility - hits is now optional
        const hits = response.hits || [];
        const totalHits = response.totalHits || response.totalResults || 0;

        console.log('📥 [useDictionarySearch] API response:', {
          hitsCount: hits.length,
          totalHits: totalHits,
          englishWordsCount: response.englishWords?.length || 0,
          arabicWordsCount: response.arabicWords?.length || 0,
        });

        setResults(hits);
        setTotalResults(totalHits);
        
        console.log('💾 [useDictionarySearch] State updated with results');
      } catch (err) {
        console.error('❌ [useDictionarySearch] Search error:', err);
        const apiError = err as APIError;
        setError(apiError);
        setResults([]);
        setTotalResults(0);
      } finally {
        setIsLoading(false);
        console.log('✔️ [useDictionarySearch] Search complete');
      }
    },
    [currentPage, resultsPerPage]
  );

  /**
   * Debounced search function
   */
  const debouncedSearch = useRef(
    debounce((searchQuery: string) => {
      search(searchQuery);
    }, debounceMs)
  ).current;

  /**
   * Auto-search when query changes (if enabled)
   */
  useEffect(() => {
    if (autoSearch && query) {
      debouncedSearch(query);
    }
  }, [query, autoSearch, debouncedSearch]);

  /**
   * Re-search when page changes
   */
  useEffect(() => {
    if (query) {
      search(query);
    }
  }, [currentPage]); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * Clear results
   */
  const clearResults = useCallback(() => {
    setQuery('');
    setResults([]);
    setTotalResults(0);
    setError(null);
    setCurrentPage(1);
  }, []);

  /**
   * Update query
   */
  const updateQuery = useCallback((newQuery: string) => {
    setQuery(newQuery);
    setCurrentPage(1); // Reset to first page on new query
  }, []);

  return {
    query,
    setQuery: updateQuery,
    results,
    totalResults,
    isLoading,
    error,
    search,
    clearResults,
    currentPage,
    setCurrentPage,
    resultsPerPage,
  };
}

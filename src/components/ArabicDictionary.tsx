/**
 * ArabicDictionary Component
 * Main container component for the Arabic-English dictionary
 */

'use client';

import React, { useEffect, useCallback } from 'react';
import { DictionarySearchBar } from './DictionarySearchBar';
import { DictionaryResults } from './DictionaryResults';
import { useDictionarySearch } from '../hooks/useDictionarySearch';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import type { ArabicDictionaryProps } from '../types';

export function ArabicDictionary({
  apiUrl = 'http://192.168.4.54:3001',
  isVisible = true,
  onClose,
  onWordSelect,
  onAudioPlay: onAudioPlayCallback,
  onError,
  resultsPerPage = 20,
  showPhonetics = true,
  showWordForms = true,
  showThesaurus = true,
  highlightSearchTerms = true,
  enableAudio = true,
  audioVolume = 0.8,
  autoPlayAudio = false,
  className = '',
  theme = 'auto',
  compact = false,
  mode = 'standalone',
  initialQuery = '',
  showCloseButton = mode === 'integrated',
}: ArabicDictionaryProps) {
  // Dictionary search hook
  const {
    query,
    setQuery,
    results,
    totalResults,
    isLoading,
    error,
    search,
    clearResults,
    currentPage,
    setCurrentPage,
  } = useDictionarySearch({
    apiUrl,
    resultsPerPage,
    autoSearch: false,
  });

  // Debug logging
  console.log('📚 [ArabicDictionary] Current state:', {
    query,
    resultsCount: results.length,
    totalResults,
    isLoading,
    hasError: !!error,
    currentPage,
  });

  // Audio player hook
  const { play: playAudio, error: audioError } = useAudioPlayer({
    apiUrl,
    autoPlay: autoPlayAudio,
    volume: audioVolume,
  });

  // Initialize with initial query
  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      search(initialQuery);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Report errors to parent
  useEffect(() => {
    if (error && onError) {
      onError(error);
    }
  }, [error, onError]);

  useEffect(() => {
    if (audioError && onError) {
      onError(audioError);
    }
  }, [audioError, onError]);

  // Handle search
  const handleSearch = useCallback(
    (searchQuery: string) => {
      console.log('🔍 [ArabicDictionary] handleSearch called:', { searchQuery });
      setQuery(searchQuery); // Update the query state
      if (searchQuery.trim()) {
        search(searchQuery);
      } else {
        clearResults();
      }
    },
    [search, clearResults, setQuery]
  );

  // Handle audio play
  const handleAudioPlay = useCallback(
    async (soundFile: string) => {
      if (enableAudio) {
        await playAudio(soundFile);
        if (onAudioPlayCallback) {
          onAudioPlayCallback(soundFile);
        }
      }
    },
    [enableAudio, playAudio, onAudioPlayCallback]
  );

  // Handle word selection
  const handleWordSelect = useCallback(
    (entry: any) => {
      if (onWordSelect) {
        onWordSelect(entry);
      }
    },
    [onWordSelect]
  );

  // Handle close
  const handleClose = useCallback(() => {
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  // Handle Escape key for closing
  useEffect(() => {
    if (mode === 'integrated' && isVisible) {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          handleClose();
        }
      };

      window.addEventListener('keydown', handleEscape);
      return () => window.removeEventListener('keydown', handleEscape);
    }
  }, [mode, isVisible, handleClose]);

  // Don't render if not visible (in integrated mode)
  if (mode === 'integrated' && !isVisible) {
    return null;
  }

  // Determine theme class
  const themeClass = theme === 'dark' ? 'dark' : theme === 'light' ? '' : '';

  return (
    <div
      className={`dict-container ${mode === 'integrated' ? 'dict-container-integrated' : 'dict-container-standalone'} ${themeClass} ${className}`}
    >
      {/* Wrapper for integrated mode */}
      {mode === 'integrated' ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header with close button */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <span className="text-2xl">📚</span>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Arabic Dictionary
                </h1>
              </div>
              {showCloseButton && (
                <button
                  onClick={handleClose}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  aria-label="Close dictionary"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Search Bar */}
                <DictionarySearchBar
                  placeholder="Search English or Arabic..."
                  onSearch={handleSearch}
                  autoFocus={true}
                  debounceMs={0}
                  initialQuery={query}
                />

                {/* Results */}
                <DictionaryResults
                  results={results}
                  totalResults={totalResults}
                  query={query}
                  isLoading={isLoading}
                  error={error}
                  onEntrySelect={handleWordSelect}
                  onAudioPlay={handleAudioPlay}
                  currentPage={currentPage}
                  resultsPerPage={resultsPerPage}
                  onPageChange={setCurrentPage}
                  showPhonetics={showPhonetics}
                  showWordForms={showWordForms}
                  showThesaurus={showThesaurus}
                  highlightSearchTerms={highlightSearchTerms}
                  enableAudio={enableAudio}
                  compact={compact}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Standalone mode */
        <div className="max-w-6xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-4xl">📚</span>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Arabic Dictionary
              </h1>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Search 21,972 English-Arabic dictionary entries with audio pronunciations
            </p>
          </div>

          {/* Search Bar */}
          <div className="mb-8">
            <DictionarySearchBar
              placeholder="Search English or Arabic..."
              onSearch={handleSearch}
              autoFocus={true}
              debounceMs={0}
              initialQuery={query}
            />
          </div>

          {/* Results */}
          <DictionaryResults
            results={results}
            totalResults={totalResults}
            query={query}
            isLoading={isLoading}
            error={error}
            onEntrySelect={handleWordSelect}
            onAudioPlay={handleAudioPlay}
            currentPage={currentPage}
            resultsPerPage={resultsPerPage}
            onPageChange={setCurrentPage}
            showPhonetics={showPhonetics}
            showWordForms={showWordForms}
            showThesaurus={showThesaurus}
            highlightSearchTerms={highlightSearchTerms}
            enableAudio={enableAudio}
            compact={compact}
          />
        </div>
      )}
    </div>
  );
}

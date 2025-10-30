/**
 * DictionaryEntry Component
 * Display a single dictionary word entry with all details
 */

'use client';

import React, { useState } from 'react';
import type { DictionaryEntryProps } from '../types';
import {
  formatPartOfSpeech,
  formatUsageFrequency,
  getUsageColor,
  getPartOfSpeechIcon,
  formatWordFormType,
} from '../utils/formatters';

export function DictionaryEntry({
  entry,
  onAudioPlay,
  onWordSelect,
  expandForms = false,
  showWordForms = true,
  showThesaurus = true,
  showPhonetics = true,
  highlightTerms = true,
  enableAudio = true,
  compact = false,
  className = '',
}: DictionaryEntryProps) {
  const [formsExpanded, setFormsExpanded] = useState(expandForms);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);

  // Debug logging
  console.log('📄 [DictionaryEntry] Rendering entry:', {
    id: entry.id,
    english: entry.english,
    arabic: entry.arabic,
    hasArabic: !!entry.arabic,
    arabicLength: entry.arabic?.length || 0,
  });

  // Handle audio play
  const handleAudioPlay = async (soundFile: string) => {
    if (enableAudio && onAudioPlay) {
      setPlayingAudio(soundFile);
      await onAudioPlay(soundFile);
      setPlayingAudio(null);
    }
  };

  // Handle word selection
  const handleWordSelect = () => {
    if (onWordSelect) {
      onWordSelect(entry);
    }
  };

  // Get display text (use formatted if available and highlighting enabled)
  const getDisplayText = (formatted: string | undefined, original: string) => {
    if (highlightTerms && formatted) {
      return <span dangerouslySetInnerHTML={{ __html: formatted }} />;
    }
    return original;
  };

  return (
    <div
      className={`dict-entry bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow ${className}`}
    >
      {/* Entry Header */}
      <div className="dict-entry-header flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {/* Part of Speech Icon */}
            <span className="text-2xl" title={formatPartOfSpeech(entry.partOfSpeech)}>
              {getPartOfSpeechIcon(entry.partOfSpeech)}
            </span>

            {/* English Word */}
            <h3 className="dict-entry-word text-xl font-semibold text-gray-900 dark:text-white">
              {getDisplayText(entry._formatted?.english, entry.english)}
            </h3>

            {/* Part of Speech Badge */}
            <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded">
              {formatPartOfSpeech(entry.partOfSpeech)}
            </span>

            {/* Usage Frequency Badge */}
            <span className={`px-2 py-0.5 text-xs font-medium rounded ${getUsageColor(entry.usage)}`}>
              {formatUsageFrequency(entry.usage)}
            </span>
          </div>

          {/* Phonetic Transcription */}
          {showPhonetics && entry.phonetic && (
            <div className="dict-entry-phonetic text-sm text-gray-600 dark:text-gray-400 font-mono">
              [{entry.phonetic}]
            </div>
          )}
        </div>

        {/* Audio Button */}
        {enableAudio && entry.soundFile && (
          <button
            onClick={() => handleAudioPlay(entry.soundFile)}
            className="dict-entry-audio ml-3 p-2 text-green-600 hover:text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20 rounded-full transition-colors"
            aria-label="Play English pronunciation"
            disabled={playingAudio === entry.soundFile}
          >
            {playingAudio === entry.soundFile ? (
              <svg className="w-6 h-6 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        )}
      </div>

      {/* Arabic Translation */}
      {entry.arabic && (
        <div className="dict-entry-translation mb-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Arabic Translation:</div>
            {/* Audio Button for Arabic - uses arabicSoundFile if available */}
            {enableAudio && (entry.arabicSoundFile || entry.soundFile) && (
              <button
                onClick={() => {
                  const soundToPlay = entry.arabicSoundFile || entry.soundFile;
                  handleAudioPlay(soundToPlay);
                }}
                className="p-1.5 text-orange-600 hover:text-orange-700 hover:bg-orange-100 dark:text-orange-400 dark:hover:bg-orange-900/30 rounded-full transition-colors"
                aria-label="Play Arabic pronunciation"
                disabled={playingAudio === (entry.arabicSoundFile || entry.soundFile)}
                title="Listen to Arabic pronunciation"
              >
                {playingAudio === (entry.arabicSoundFile || entry.soundFile) ? (
                  <svg className="w-5 h-5 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            )}
          </div>
          <button
            onClick={handleWordSelect}
            className="text-3xl font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline cursor-pointer transition-colors text-left w-full block"
            dir="rtl"
            lang="ar"
            title="Click to use this word"
          >
            {getDisplayText(entry._formatted?.arabic, entry.arabic)}
          </button>
        </div>
      )}

      {/* Picture (V3 API) */}
      {entry.pictureUrl && (
        <div className="dict-entry-picture mb-3">
          <div className="relative rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <img
              src={entry.pictureUrl}
              alt={entry.pictureAlt || entry.english}
              className="w-full h-48 object-cover"
              loading="lazy"
            />
            {entry.pictureCaption && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                <p className="text-white text-sm font-medium">
                  {entry.pictureCaption}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Notes */}
      {entry.notes && (
        <div className="mb-3 text-sm text-gray-700 dark:text-gray-300">
          <span className="font-medium">Note:</span> {entry.notes}
        </div>
      )}

      {/* Thesaurus Category */}
      {showThesaurus && entry.thesaurus && (
        <div className="dict-entry-metadata mb-3">
          <span className="inline-flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            {entry.thesaurus}
          </span>
        </div>
      )}

      {/* Word Forms */}
      {showWordForms && entry.forms && entry.forms.length > 0 && (
        <div className="dict-entry-forms mb-3">
          <button
            onClick={() => setFormsExpanded(!formsExpanded)}
            className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-2"
          >
            <svg
              className={`w-4 h-4 transform transition-transform ${formsExpanded ? 'rotate-90' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Word Forms ({entry.forms.length})
          </button>

          {formsExpanded && (
            <div className="space-y-2 pl-6">
              {entry.forms.map((form, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between text-sm bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-700/50 dark:to-blue-900/20 rounded-lg p-3 border border-gray-200 dark:border-gray-600"
                >
                  <div className="flex-1 space-y-1">
                    {/* English Form */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-medium min-w-[60px]">
                        {formatWordFormType(form.form)}:
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {form.pr}
                      </span>
                      {form.tr && form.tr !== form.pr && (
                        <span className="text-gray-600 dark:text-gray-400 italic">
                          ({form.tr})
                        </span>
                      )}
                    </div>
                    
                    {/* Arabic Form */}
                    {form.arabic && form.arabic !== 'None' && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium min-w-[60px]">
                          Arabic:
                        </span>
                        <span className="text-lg font-medium text-blue-700 dark:text-blue-300" dir="rtl" lang="ar">
                          {form.arabic}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* Audio Button */}
                  {enableAudio && form.sound_id && (
                    <button
                      onClick={() => handleAudioPlay(`${form.sound_id}.mp3`)}
                      className="ml-3 p-2 text-green-600 hover:text-green-700 hover:bg-green-100 dark:text-green-400 dark:hover:text-green-300 dark:hover:bg-green-900/30 rounded-full transition-colors flex-shrink-0"
                      aria-label={`Play pronunciation for ${form.pr}`}
                      title="Listen to pronunciation"
                      disabled={playingAudio === `${form.sound_id}.mp3`}
                    >
                      {playingAudio === `${form.sound_id}.mp3` ? (
                        <svg className="w-5 h-5 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Use Word Button (for integrated mode) */}
      {onWordSelect && entry.arabic && (
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleWordSelect}
            className="w-full py-2 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            Use This Word
          </button>
        </div>
      )}
    </div>
  );
}

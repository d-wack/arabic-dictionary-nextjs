'use client';

import { ArabicDictionary } from '../src/components/ArabicDictionary';
import '../src/styles/dictionary.css';
import { useState } from 'react';

export default function Home() {
  const [notification, setNotification] = useState('');

  const handleWordSelect = async (entry: any) => {
    console.log('Selected word:', entry);
    
    // Copy Arabic word to clipboard
    try {
      await navigator.clipboard.writeText(entry.arabic);
      setNotification(`Copied "${entry.arabic}" to clipboard!`);
      
      // Clear notification after 3 seconds
      setTimeout(() => setNotification(''), 3000);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
      setNotification('Failed to copy to clipboard');
      setTimeout(() => setNotification(''), 3000);
    }
  };

  return (
    <div className="relative">
      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {notification}
          </div>
        </div>
      )}

      <ArabicDictionary
        apiUrl="http://192.168.4.54:3001"
        mode="standalone"
        enableAudio={true}
        showPhonetics={true}
        showWordForms={true}
        showThesaurus={true}
        resultsPerPage={10}
        onWordSelect={handleWordSelect}
        onAudioPlay={(soundFile) => {
          console.log('Playing audio:', soundFile);
        }}
        onError={(error) => {
          console.error('Dictionary error:', error);
        }}
      />
    </div>
  );
}

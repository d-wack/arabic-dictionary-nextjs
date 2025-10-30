'use client';

import { ArabicDictionary } from '../src/components/ArabicDictionary';
import '../src/styles/dictionary.css';

export default function Home() {
  return (
    <ArabicDictionary
      apiUrl="http://192.168.4.54:3001"
      mode="standalone"
      enableAudio={true}
      showPhonetics={true}
      showWordForms={true}
      showThesaurus={true}
      resultsPerPage={10}
      onWordSelect={(entry) => {
        console.log('Selected word:', entry);
      }}
      onAudioPlay={(soundFile) => {
        console.log('Playing audio:', soundFile);
      }}
      onError={(error) => {
        console.error('Dictionary error:', error);
      }}
    />
  );
}

# Arabic Dictionary Component - Solution Design

**Version:** 1.0.0  
**Date:** October 29, 2025  
**Status:** Design Phase  
**Project:** @dwack1234/arabic-dictionary-nextjs  

---

## 📋 Table of Contents

1. [Executive Summary](#executive-summary)
2. [Project Overview](#project-overview)
3. [API Analysis](#api-analysis)
4. [Component Architecture](#component-architecture)
5. [Implementation Phases](#implementation-phases)
6. [Technical Specifications](#technical-specifications)
7. [Component API Design](#component-api-design)
8. [UI/UX Design](#uiux-design)
9. [Integration Strategy](#integration-strategy)
10. [Testing Strategy](#testing-strategy)
11. [Publication & Deployment](#publication--deployment)
12. [Timeline & Milestones](#timeline--milestones)

---

## 1. Executive Summary

### Objective
Create a reusable Next.js component (`@dwack1234/arabic-dictionary-nextjs`) that provides English-to-Arabic dictionary lookup functionality with audio pronunciations, phonetic transcriptions, and rich word information. The component will be published to npm and integrated into the Arabic keyboard as an optional feature.

### Key Features
- 🔍 Real-time search across 21,972 dictionary entries
- 🎵 Audio pronunciation playback (21,964+ audio files)
- 📖 Multiple word forms (singular/plural, verb tenses)
- 🏷️ Part of speech classification
- 📝 Phonetic transcriptions
- 🔗 Similar words and thesaurus categories
- ⚡ Sub-10ms search responses (Meilisearch-powered)
- 🎨 Customizable styling and theming
- 📱 Responsive design (mobile-first)

### Success Criteria
1. ✅ Standalone component published to npm
2. ✅ Full TypeScript support with complete type definitions
3. ✅ Comprehensive unit test coverage (>80%)
4. ✅ Complete documentation with examples
5. ✅ Seamless integration with Arabic keyboard component
6. ✅ Performance: Search results in <100ms (including network)
7. ✅ Accessibility: WCAG 2.1 AA compliance

---

## 2. Project Overview

### 2.1 Problem Statement
Users of the Arabic keyboard need quick access to an English-to-Arabic dictionary to:
- Look up Arabic translations while typing
- Learn correct pronunciation of words
- Understand word usage and context
- Access related words and forms

### 2.2 Solution Approach
Build a modular, standalone dictionary component that:
1. **Standalone Mode**: Works independently as a dictionary lookup tool
2. **Integrated Mode**: Embeds seamlessly into the Arabic keyboard interface with **toggle show/hide functionality**
3. **API-Powered**: Leverages existing Meilisearch API for fast, accurate searches
4. **Progressive Enhancement**: Works with or without audio playback
5. **On-Demand Display**: Dictionary panel can be shown/hidden via dedicated button press

### 2.3 User Personas

**Primary Users:**
- Arabic language learners using the keyboard
- Translators needing quick reference
- Educators teaching Arabic
- Developers building Arabic-language applications

**Use Cases:**
1. Quick word lookup while typing
2. Pronunciation learning
3. Word form exploration (plurals, verb conjugations)
4. Related word discovery

---

## 3. API Analysis

### 3.1 API Endpoint Summary

| Endpoint | Method | Purpose | Response Time |
|----------|--------|---------|---------------|
| `/health` | GET | Health check | <5ms |
| `/api/stats` | GET | Database statistics | <10ms |
| `/api/search` | GET | Search words | <10ms |
| `/api/words` | GET | Paginated word list | <20ms |
| `/api/words/:id` | GET | Single word details | <5ms |
| `/api/media/:filename` | GET | Audio file | <50ms |

### 3.2 Search API Response Structure

```typescript
interface SearchResponse {
  hits: DictionaryEntry[];
  totalHits: number;
  query: string;
  processingTimeMs: number;
}

interface DictionaryEntry {
  id: string;
  english: string;
  arabic: string;
  phonetic: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'interjection' | 'conjunction';
  notes: string;
  thesaurus: string;
  usage: 'daily' | 'regularly' | 'occasionally' | 'rarely';
  soundFile: string;
  meaningIds: string[];
  similarWords: string[];
  forms: WordForm[];
  _formatted?: Partial<DictionaryEntry>; // Search highlighting
}

interface WordForm {
  pr: string;      // Pronunciation
  tr: string;      // Transliteration
  arabic: string;  // Arabic text
  form: string;    // Form type (s, pl, inf, p, pass, etc.)
  sound_id: string;
}
```

### 3.3 API Capabilities

✅ **Strengths:**
- Fast search with typo tolerance
- Supports Arabic and English queries
- Automatic search term highlighting
- Rich metadata (usage frequency, thesaurus categories)
- Multiple word forms with individual audio
- Pagination and filtering support

⚠️ **Limitations:**
- No Arabic root-based search (only 1 entry has root field)
- Limited example sentences (only 1 entry has examples)
- Some entries missing Arabic translations
- Audio files require separate HTTP requests

### 3.4 API Configuration

```typescript
const API_CONFIG = {
  baseUrl: 'http://192.168.4.54:3001',
  endpoints: {
    health: '/health',
    stats: '/api/stats',
    search: '/api/search',
    words: '/api/words',
    word: '/api/words/:id',
    media: '/api/media/:filename'
  },
  defaults: {
    searchLimit: 20,
    searchOffset: 0,
    timeout: 5000
  }
};
```

---

## 4. Component Architecture

### 4.1 Component Hierarchy

```
ArabicDictionary (Main Container)
├── DictionarySearchBar
│   ├── SearchInput
│   └── SearchButton
├── DictionaryResults
│   ├── ResultsHeader (count, query info)
│   ├── ResultsList
│   │   └── DictionaryEntry × N
│   │       ├── EntryHeader (word, part of speech)
│   │       ├── PhoneticDisplay
│   │       ├── AudioPlayer
│   │       ├── TranslationDisplay
│   │       ├── WordFormsSection
│   │       │   └── WordForm × N
│   │       ├── SimilarWordsSection
│   │       └── MetadataDisplay (thesaurus, usage)
│   └── PaginationControls
├── DictionarySettings (optional)
│   ├── APIConfiguration
│   ├── DisplayPreferences
│   └── AudioSettings
└── LoadingStates / ErrorStates
```

### 4.2 State Management

```typescript
interface DictionaryState {
  // Search state
  query: string;
  searchResults: DictionaryEntry[];
  totalResults: number;
  isSearching: boolean;
  searchError: Error | null;
  
  // Pagination
  currentPage: number;
  resultsPerPage: number;
  
  // UI state
  selectedEntry: DictionaryEntry | null;
  expandedForms: Set<string>;
  
  // Audio state
  currentlyPlaying: string | null;
  audioVolume: number;
  
  // Configuration
  apiUrl: string;
  highlightResults: boolean;
  showPhonetics: boolean;
  autoPlayAudio: boolean;
}
```

### 4.3 Component Props (Public API)

```typescript
interface ArabicDictionaryProps {
  // Required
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
  showSimilarWords?: boolean; // Default: true
  showThesaurus?: boolean; // Default: true
  highlightSearchTerms?: boolean; // Default: true
  
  // Audio options
  enableAudio?: boolean; // Default: true
  audioVolume?: number; // Default: 0.8 (0-1)
  autoPlayAudio?: boolean; // Default: false
  
  // Styling
  className?: string;
  theme?: 'light' | 'dark' | 'auto'; // Default: 'auto'
  compact?: boolean; // Default: false (compact view for integration)
  
  // Integration mode
  mode?: 'standalone' | 'integrated'; // Default: 'standalone'
  initialQuery?: string;
  showCloseButton?: boolean; // Default: true in integrated mode
}
```

---

## 5. Implementation Phases

### Phase 1: Core Component Development (Week 1)
**Goal:** Create functional standalone dictionary component

**Tasks:**
1. ✅ Project setup (Next.js, TypeScript, Tailwind CSS)
2. 🔲 API client implementation
3. 🔲 Type definitions for all API responses
4. 🔲 Core search functionality
5. 🔲 Basic UI components:
   - SearchBar
   - ResultsList
   - DictionaryEntry card
6. 🔲 Audio playback integration
7. 🔲 Error handling and loading states

**Deliverables:**
- Working search functionality
- Display of search results with audio
- Basic responsive layout

---

### Phase 2: Enhanced Features (Week 2)
**Goal:** Add advanced features and polish

**Tasks:**
1. 🔲 Word forms display and expansion
2. 🔲 Similar words section
3. 🔲 Pagination implementation
4. 🔲 Search result highlighting
5. 🔲 Settings panel
6. 🔲 Keyboard shortcuts (Enter to search, Escape to clear)
7. 🔲 Debounced search (real-time as you type)
8. 🔲 Search history (optional)

**Deliverables:**
- Full-featured dictionary interface
- Optimized performance
- User preferences management

---

### Phase 3: Testing & Documentation (Week 3)
**Goal:** Ensure quality and usability

**Tasks:**
1. 🔲 Unit tests (Jest + React Testing Library)
   - API client tests
   - Component rendering tests
   - User interaction tests
   - Audio playback tests
2. 🔲 Integration tests
3. 🔲 Accessibility audit (a11y)
4. 🔲 Performance optimization
5. 🔲 Documentation:
   - README.md with examples
   - API documentation
   - Integration guide
   - Storybook stories (optional)

**Deliverables:**
- >80% test coverage
- Comprehensive documentation
- WCAG 2.1 AA compliance

---

### Phase 4: NPM Publication (Week 3-4)
**Goal:** Publish reusable component to npm

**Tasks:**
1. 🔲 Package configuration (package.json)
2. 🔲 Build system setup (tsup or rollup)
3. 🔲 CSS bundling strategy
4. 🔲 Type declaration exports
5. 🔲 npm publish workflow
6. 🔲 Version tagging (SemVer)
7. 🔲 npm package testing in isolated environment

**Deliverables:**
- Published package: `@dwack1234/arabic-dictionary-nextjs@1.0.0`
- Working installation: `npm install @dwack1234/arabic-dictionary-nextjs`

---

### Phase 5: Keyboard Integration (Week 4)
**Goal:** Integrate dictionary into Arabic keyboard component with **toggle show/hide functionality**

**Tasks:**
1. 🔲 Install dictionary component in keyboard project
2. 🔲 Create "📚 Dictionary" toggle button with show/hide states
3. 🔲 Implement modal/panel display with overlay
4. 🔲 Add close button and overlay click-to-close
5. 🔲 Word selection → keyboard input flow
6. 🔲 Unified theme/styling with keyboard
7. 🔲 Smooth show/hide animations
8. 🔲 Keyboard shortcuts (Escape to close, Ctrl+D to toggle)
9. 🔲 Integration tests for toggle functionality
10. 🔲 Update keyboard documentation with dictionary usage
11. 🔲 Version bump and publish keyboard (v1.0.9)

**Deliverables:**
- Arabic keyboard with toggleable dictionary feature
- Clear visual states (shown/hidden)
- Smooth UX for showing and hiding dictionary
- Updated documentation with toggle examples
- Example implementations showing on-demand usage

---

## 6. Technical Specifications

### 6.1 Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Framework | Next.js | 15+ | React framework with App Router |
| Language | TypeScript | 5+ | Type safety |
| Styling | Tailwind CSS | 3+ | Utility-first CSS |
| HTTP Client | Native Fetch | - | API requests |
| Audio | HTMLAudioElement | - | Audio playback |
| Testing | Jest + RTL | Latest | Unit/integration tests |
| Build | tsup | Latest | Package bundling |
| Linting | ESLint | Latest | Code quality |

### 6.2 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari 14+, Chrome Android 90+)

### 6.3 Dependencies

**Production:**
```json
{
  "dependencies": {
    "react": "^18.0.0 || ^19.0.0",
    "react-dom": "^18.0.0 || ^19.0.0",
    "next": "^15.0.0"
  }
}
```

**Development:**
```json
{
  "devDependencies": {
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "@tailwindcss/postcss": "^4.0.0",
    "jest": "^29.0.0",
    "@testing-library/react": "^14.0.0",
    "@testing-library/jest-dom": "^6.0.0",
    "tsup": "^8.0.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^15.0.0"
  }
}
```

### 6.4 Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| Initial Load | <500ms | Time to Interactive |
| Search Response | <100ms | Click to Results Display |
| Audio Load | <200ms | Click to Playback Start |
| Bundle Size | <50KB | Gzipped |
| Lighthouse Score | >90 | Performance |
| Memory Usage | <10MB | Heap Snapshot |

---

## 7. Component API Design

### 7.1 Core Components

#### ArabicDictionary (Main Component)

```typescript
import { ArabicDictionary } from '@dwack1234/arabic-dictionary-nextjs';

<ArabicDictionary
  apiUrl="http://192.168.4.54:3001"
  resultsPerPage={20}
  onWordSelect={(entry) => console.log('Selected:', entry.english)}
  theme="dark"
  enableAudio={true}
  showPhonetics={true}
/>
```

#### DictionarySearchBar

```typescript
import { DictionarySearchBar } from '@dwack1234/arabic-dictionary-nextjs';

<DictionarySearchBar
  placeholder="Search English or Arabic..."
  onSearch={(query) => performSearch(query)}
  autoFocus={true}
  debounceMs={300}
/>
```

#### DictionaryEntry

```typescript
import { DictionaryEntry } from '@dwack1234/arabic-dictionary-nextjs';

<DictionaryEntry
  entry={entryData}
  onAudioPlay={(soundFile) => playAudio(soundFile)}
  expandForms={true}
  showThesaurus={true}
  highlightTerms={true}
/>
```

### 7.2 Hooks

```typescript
// Custom hook for dictionary search
import { useDictionarySearch } from '@dwack1234/arabic-dictionary-nextjs';

const MyComponent = () => {
  const {
    query,
    setQuery,
    results,
    totalResults,
    isLoading,
    error,
    search,
    clearResults
  } = useDictionarySearch({
    apiUrl: 'http://192.168.4.54:3001',
    debounceMs: 300
  });

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      {isLoading && <p>Loading...</p>}
      {results.map(entry => <div key={entry.id}>{entry.english}</div>)}
    </div>
  );
};
```

```typescript
// Custom hook for audio playback
import { useAudioPlayer } from '@dwack1234/arabic-dictionary-nextjs';

const AudioComponent = () => {
  const {
    play,
    pause,
    stop,
    isPlaying,
    currentFile,
    volume,
    setVolume
  } = useAudioPlayer({
    apiUrl: 'http://192.168.4.54:3001',
    autoPlay: false
  });

  return (
    <button onClick={() => play('354.mp3')}>
      Play Pronunciation
    </button>
  );
};
```

### 7.3 Utility Functions

```typescript
// Export utility functions for advanced use cases
import {
  fetchDictionaryEntry,
  searchDictionary,
  getAudioUrl,
  formatPartOfSpeech,
  formatUsageFrequency
} from '@dwack1234/arabic-dictionary-nextjs/utils';

// Direct API calls
const results = await searchDictionary('book', {
  apiUrl: 'http://192.168.4.54:3001',
  limit: 10
});

// Get audio file URL
const audioUrl = getAudioUrl('354.mp3', 'http://192.168.4.54:3001');
```

---

## 8. UI/UX Design

### 8.1 Layout Modes

#### Standalone Mode (Full Page)
```
┌─────────────────────────────────────────────────┐
│  Arabic Dictionary                    [⚙️ Settings] │
├─────────────────────────────────────────────────┤
│  🔍 [Search English or Arabic...]     [Search]   │
├─────────────────────────────────────────────────┤
│  📊 21,972 words · Showing 1-20 for "book"       │
├─────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────┐  │
│  │ 📖 book [book]                   🔊 [Play] │  │
│  │ noun · daily use                           │  │
│  │                                             │  │
│  │ Arabic: بوك                                │  │
│  │ Thesaurus: communication: publication      │  │
│  │                                             │  │
│  │ Forms:                                      │  │
│  │   • book (singular) 🔊                     │  │
│  │   • books (plural) 🔊                      │  │
│  │                                             │  │
│  │ Similar: novel, publication, text...       │  │
│  └───────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────┐  │
│  │ 📖 book [book]                   🔊 [Play] │  │
│  │ verb · regularly                           │  │
│  │ ...                                         │  │
│  └───────────────────────────────────────────┘  │
├─────────────────────────────────────────────────┤
│  [◀ Previous]  Page 1 of 1  [Next ▶]           │
└─────────────────────────────────────────────────┘
```

#### Integrated Mode (Keyboard Panel)
```
┌─────────────────────────────────────────────────┐
│  [Arabic Keyboard]                   [📚 Show]  │
│  ┌─────────────────────────────────────────┐   │
│  │  ا   ب   ت   ...                        │   │
│  └─────────────────────────────────────────┘   │
│                                                  │
│  [Text Input Area]                              │
└─────────────────────────────────────────────────┘

        User clicks [📚 Show Dictionary]
                      ▼

┌─────────────────────────────────────────────────┐
│  [Arabic Keyboard]                   [📚 Hide]  │
│  ┌─────────────────────────────────────────┐   │
│  │  ا   ب   ت   ...                        │   │
│  └─────────────────────────────────────────┘   │
├─────────────────────────────────────────────────┤
│  📚 Dictionary                          [✕]     │
│  🔍 [Search English or Arabic...]               │
│  ┌─────────────────────────────────────────┐   │
│  │ 📖 book (noun) 🔊             [Use Word]│   │
│  │ Arabic: كتاب                            │   │
│  │ Phonetic: [kitab]                       │   │
│  └─────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────┐   │
│  │ 📖 book (verb) 🔊              [Use Word]│   │
│  │ Arabic: حجز                             │   │
│  │ Phonetic: [hajaza]                      │   │
│  └─────────────────────────────────────────┘   │
│  [Show More Results...]                         │
└─────────────────────────────────────────────────┘

        User clicks [✕] or [📚 Hide Dictionary]
                      ▼

┌─────────────────────────────────────────────────┐
│  [Arabic Keyboard]                   [📚 Show]  │
│  ┌─────────────────────────────────────────┐   │
│  │  ا   ب   ت   ...                        │   │
│  └─────────────────────────────────────────┘   │
│                                                  │
│  [Text Input Area with inserted word: كتاب]    │
└─────────────────────────────────────────────────┘
```

### 8.2 Visual Design System

#### Color Palette
```typescript
const theme = {
  light: {
    primary: '#2563eb',      // Blue-600
    secondary: '#64748b',    // Slate-500
    background: '#ffffff',   // White
    surface: '#f8fafc',      // Slate-50
    border: '#e2e8f0',       // Slate-200
    text: '#0f172a',         // Slate-900
    textSecondary: '#64748b', // Slate-500
    accent: '#10b981',       // Green-500 (audio play)
    error: '#ef4444'         // Red-500
  },
  dark: {
    primary: '#3b82f6',      // Blue-500
    secondary: '#94a3b8',    // Slate-400
    background: '#0f172a',   // Slate-900
    surface: '#1e293b',      // Slate-800
    border: '#334155',       // Slate-700
    text: '#f8fafc',         // Slate-50
    textSecondary: '#cbd5e1', // Slate-300
    accent: '#34d399',       // Green-400
    error: '#f87171'         // Red-400
  }
};
```

#### Typography
```css
.dict-heading-lg { /* Word headings */
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 2rem;
}

.dict-heading-md { /* Section headings */
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.75rem;
}

.dict-body { /* Main text */
  font-size: 1rem;
  line-height: 1.5rem;
}

.dict-body-sm { /* Secondary text */
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.dict-phonetic { /* Phonetic transcription */
  font-family: 'Courier New', monospace;
  font-size: 1rem;
  color: var(--text-secondary);
}

.dict-arabic { /* Arabic text */
  font-size: 1.25rem;
  font-weight: 500;
  direction: rtl;
}
```

#### Spacing & Layout
```typescript
const spacing = {
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  xxl: '3rem'      // 48px
};
```

### 8.3 Responsive Breakpoints

```typescript
const breakpoints = {
  mobile: '320px',   // Small phones
  tablet: '768px',   // Tablets
  desktop: '1024px', // Desktop
  wide: '1280px'     // Wide screens
};
```

**Mobile-First Approach:**
- Single column layout on mobile
- Collapsible word forms and similar words
- Sticky search bar
- Bottom sheet for entry details

---

## 9. Integration Strategy

### 9.1 Arabic Keyboard Integration

#### Step 1: Install Dictionary Component
```bash
cd arabic-keyboard-nextjs
npm install @dwack1234/arabic-dictionary-nextjs@1.0.0
```

#### Step 2: Add Dictionary Toggle Button
```typescript
// src/components/ArabicKeyboard.tsx

import { useState } from 'react';
import { ArabicDictionary } from '@dwack1234/arabic-dictionary-nextjs';

export const ArabicKeyboard = (props) => {
  const [showDictionary, setShowDictionary] = useState(false);

  const handleToggleDictionary = () => {
    setShowDictionary(!showDictionary);
  };

  const handleCloseDictionary = () => {
    setShowDictionary(false);
  };

  return (
    <div className="keyboard-wrapper">
      {/* Keyboard UI */}
      <div className="keyboard-container">
        {/* ... existing keyboard code ... */}
        
        {/* Dictionary Toggle Button - Prominently Placed */}
        <button
          onClick={handleToggleDictionary}
          className={`dictionary-toggle-btn ${showDictionary ? 'active' : ''}`}
          aria-label={showDictionary ? 'Hide Dictionary' : 'Show Dictionary'}
          aria-pressed={showDictionary}
        >
          📚 {showDictionary ? 'Hide' : 'Show'} Dictionary
        </button>
      </div>

      {/* Dictionary Panel - Conditionally Rendered */}
      {showDictionary && (
        <div className="dictionary-panel-overlay">
          <div className="dictionary-panel">
            <ArabicDictionary
              mode="integrated"
              compact={true}
              isVisible={showDictionary}
              apiUrl="http://192.168.4.54:3001"
              onClose={handleCloseDictionary}
              onWordSelect={(entry) => {
                // Insert Arabic word into keyboard input
                if (entry.arabic) {
                  props.onTextChange?.(props.currentText + entry.arabic);
                }
                // Optionally auto-close after selection
                // setShowDictionary(false);
              }}
              theme={props.theme}
              enableAudio={true}
              showCloseButton={true}
            />
          </div>
        </div>
      )}
    </div>
  );
};
```

#### Step 3: Update Keyboard Layout
Add dictionary key to keyboard layouts:

```typescript
// src/data/keyboardLayouts.ts

export const arabicLayout = [
  // ... existing rows ...
  [
    // ... existing keys ...
    {
      key: 'dictionary',
      arabic: '📚',
      english: 'Dict',
      special: true,
      className: 'dictionary-key'
    }
  ]
];
```

#### Step 4: Add Keyboard Prop
```typescript
// src/types/keyboard.types.ts

export interface ArabicKeyboardProps {
  // ... existing props ...
  
  // Dictionary settings
  dictionaryEnabled?: boolean; // Default: true
  dictionaryApiUrl?: string; // Default: 'http://192.168.4.54:3001'
  onDictionaryWordSelect?: (entry: DictionaryEntry) => void;
  dictionaryButtonPosition?: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left'; // Default: 'top-right'
  dictionaryAutoClose?: boolean; // Auto-close after word selection, default: false
}
```

#### Step 5: Add Toggle Button Styling
```css
/* src/styles/package.css */

.dictionary-toggle-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dictionary-toggle-btn:hover {
  background: var(--primary-color-dark);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.dictionary-toggle-btn:active {
  transform: translateY(0);
}

.dictionary-toggle-btn.active {
  background: var(--primary-color-dark);
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.2);
}

.dictionary-panel-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

.dictionary-panel {
  background: var(--background-color);
  border-radius: 1rem;
  max-width: 90vw;
  max-height: 90vh;
  overflow: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Mobile responsive */
@media (max-width: 768px) {
  .dictionary-panel {
    max-width: 100vw;
    max-height: 100vh;
    border-radius: 0;
  }
}
```

### 9.2 Component Communication Flow

```
┌─────────────────────────────────────────┐
│       Arabic Keyboard Component         │
│  ┌───────────────────────────────────┐  │
│  │  User clicks "📚 Show Dictionary" │  │
│  │  (Toggle Button)                  │  │
│  └──────────────┬────────────────────┘  │
│                 │                        │
│                 ▼                        │
│  ┌───────────────────────────────────┐  │
│  │  setShowDictionary(true)          │  │
│  │  Render Dictionary Component      │  │
│  │  + Overlay Background             │  │
│  └──────────────┬────────────────────┘  │
└─────────────────┼────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│     Arabic Dictionary Component         │
│     (Visible with close button)         │
│  ┌───────────────────────────────────┐  │
│  │  User searches for word           │  │
│  │  API: GET /api/search?q=book      │  │
│  └──────────────┬────────────────────┘  │
│                 │                        │
│                 ▼                        │
│  ┌───────────────────────────────────┐  │
│  │  Display results with audio       │  │
│  │  User browses, plays audio        │  │
│  └──────────────┬────────────────────┘  │
│                 │                        │
│                 ▼                        │
│  ┌───────────────────────────────────┐  │
│  │  User clicks word entry           │  │
│  │  OR clicks [X] close button       │  │
│  └──────────────┬────────────────────┘  │
│                 │                        │
│                 ▼                        │
│  ┌───────────────────────────────────┐  │
│  │  Call onWordSelect(entry)         │  │
│  │  OR call onClose()                │  │
│  └──────────────┬────────────────────┘  │
└─────────────────┼────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│       Arabic Keyboard Component         │
│  ┌───────────────────────────────────┐  │
│  │  If onWordSelect:                 │  │
│  │    - Insert entry.arabic to input │  │
│  │    - Auto-close (optional)        │  │
│  │  If onClose:                      │  │
│  │    - setShowDictionary(false)     │  │
│  │    - Hide dictionary panel        │  │
│  └───────────────────────────────────┘  │
│                                          │
│  User can click "📚 Hide Dictionary"    │
│  to toggle off anytime                  │
└─────────────────────────────────────────┘
```

### 9.3 Toggle Button States

The dictionary button will have clear visual states:

```typescript
// Button state management
type DictionaryButtonState = 'hidden' | 'visible-closed' | 'visible-open';

const getDictionaryButtonText = (state: DictionaryButtonState) => {
  switch (state) {
    case 'visible-closed':
      return '📚 Show Dictionary';
    case 'visible-open':
      return '📚 Hide Dictionary';
    default:
      return '';
  }
};
```

**User Experience:**
1. **Initial State**: Button shows "📚 Show Dictionary"
2. **User Clicks**: Dictionary panel slides up with overlay
3. **Panel Open**: Button changes to "📚 Hide Dictionary"
4. **User Can**:
   - Search and browse words
   - Play audio pronunciations
   - Select a word (inserts into keyboard)
   - Click [X] close button in panel
   - Click "📚 Hide Dictionary" button again
   - Click overlay background to close
5. **Panel Closes**: Button returns to "📚 Show Dictionary"

---

## 10. Testing Strategy

### 10.1 Unit Tests

**Components to Test:**
- ArabicDictionary (main component)
- DictionarySearchBar
- DictionaryEntry
- AudioPlayer
- PaginationControls

**Test Cases:**
```typescript
describe('ArabicDictionary', () => {
  it('renders search bar', () => {});
  it('performs search on button click', () => {});
  it('displays search results', () => {});
  it('handles API errors gracefully', () => {});
  it('shows loading state during search', () => {});
  it('calls onWordSelect when entry is clicked', () => {});
});

describe('DictionarySearchBar', () => {
  it('updates query on input change', () => {});
  it('triggers search on Enter key', () => {});
  it('debounces search requests', () => {});
  it('clears query on Escape key', () => {});
});

describe('DictionaryEntry', () => {
  it('displays word information correctly', () => {});
  it('plays audio on button click', () => {});
  it('expands/collapses word forms', () => {});
  it('highlights search terms in results', () => {});
  it('displays similar words', () => {});
});

describe('useAudioPlayer', () => {
  it('plays audio file', () => {});
  it('stops audio playback', () => {});
  it('handles audio loading errors', () => {});
  it('respects volume setting', () => {});
});
```

### 10.2 Integration Tests

```typescript
describe('Dictionary Integration', () => {
  it('completes full search workflow', async () => {
    render(<ArabicDictionary apiUrl="http://192.168.4.54:3001" />);
    
    // Type search query
    const searchInput = screen.getByPlaceholderText(/search/i);
    await userEvent.type(searchInput, 'book');
    
    // Click search
    const searchButton = screen.getByRole('button', { name: /search/i });
    await userEvent.click(searchButton);
    
    // Wait for results
    await waitFor(() => {
      expect(screen.getByText(/book/i)).toBeInTheDocument();
    });
    
    // Click entry
    const entry = screen.getByText('book');
    await userEvent.click(entry);
    
    // Verify callback
    expect(mockOnWordSelect).toHaveBeenCalled();
  });

  it('shows and hides dictionary panel on toggle', async () => {
    const { rerender } = render(
      <ArabicDictionary 
        mode="integrated"
        isVisible={false}
        onClose={mockOnClose}
      />
    );
    
    // Dictionary should not be visible
    expect(screen.queryByRole('search')).not.toBeInTheDocument();
    
    // Show dictionary
    rerender(
      <ArabicDictionary 
        mode="integrated"
        isVisible={true}
        onClose={mockOnClose}
      />
    );
    
    // Dictionary should now be visible
    expect(screen.getByRole('search')).toBeInTheDocument();
    
    // Click close button
    const closeButton = screen.getByRole('button', { name: /close/i });
    await userEvent.click(closeButton);
    
    // Verify onClose callback
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('closes dictionary on Escape key press', async () => {
    const mockOnClose = jest.fn();
    render(
      <ArabicDictionary 
        mode="integrated"
        isVisible={true}
        onClose={mockOnClose}
      />
    );
    
    // Press Escape key
    await userEvent.keyboard('{Escape}');
    
    // Verify close callback
    expect(mockOnClose).toHaveBeenCalled();
  });
});
```

### 10.3 API Mocking

```typescript
// __mocks__/api.ts
export const mockSearchResponse = {
  hits: [
    {
      id: '1601',
      english: 'book',
      arabic: 'كتاب',
      phonetic: 'kitab',
      partOfSpeech: 'noun',
      soundFile: '354.mp3',
      usage: 'daily',
      forms: [],
      similarWords: [],
      meaningIds: []
    }
  ],
  totalHits: 1,
  query: 'book',
  processingTimeMs: 5
};

export const setupApiMocks = () => {
  global.fetch = jest.fn((url) => {
    if (url.includes('/api/search')) {
      return Promise.resolve({
        ok: true,
        json: async () => mockSearchResponse
      });
    }
    return Promise.reject(new Error('Not found'));
  });
};
```

### 10.4 Accessibility Tests

```typescript
describe('Accessibility', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<ArabicDictionary />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('supports keyboard navigation', async () => {
    render(<ArabicDictionary />);
    const searchInput = screen.getByRole('textbox');
    
    // Tab to search input
    await userEvent.tab();
    expect(searchInput).toHaveFocus();
    
    // Tab to search button
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /search/i })).toHaveFocus();
  });

  it('has proper ARIA labels', () => {
    render(<DictionaryEntry entry={mockEntry} />);
    expect(screen.getByRole('button', { name: /play audio/i })).toBeInTheDocument();
  });
});
```

---

## 11. Publication & Deployment

### 11.1 Package Configuration

```json
{
  "name": "@dwack1234/arabic-dictionary-nextjs",
  "version": "1.0.0",
  "description": "Reusable Arabic-English dictionary component for Next.js with audio pronunciations",
  "main": "./dist/index.js",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "require": "./dist/index.js",
      "import": "./dist/index.mjs",
      "types": "./dist/index.d.ts"
    },
    "./utils": {
      "require": "./dist/utils.js",
      "import": "./dist/utils.mjs",
      "types": "./dist/utils.d.ts"
    },
    "./styles.css": "./dist/styles.css"
  },
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ],
  "scripts": {
    "build": "tsup",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "prepublishOnly": "npm run build && npm run test && npm run lint"
  },
  "keywords": [
    "arabic",
    "dictionary",
    "english-to-arabic",
    "nextjs",
    "react",
    "component",
    "meilisearch",
    "translation",
    "pronunciation",
    "audio"
  ],
  "author": "Your Name",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/d-wack/arabic-dictionary-nextjs"
  },
  "peerDependencies": {
    "react": "^18.0.0 || ^19.0.0",
    "react-dom": "^18.0.0 || ^19.0.0",
    "next": "^15.0.0"
  }
}
```

### 11.2 Build Configuration (tsup.config.ts)

```typescript
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/utils/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  external: ['react', 'react-dom', 'next'],
  injectStyle: true,
  minify: true
});
```

### 11.3 Publication Workflow

```bash
# 1. Ensure tests pass
npm run test

# 2. Build package
npm run build

# 3. Verify build output
ls -la dist/

# 4. Test in local project
npm link
cd ../test-project
npm link @dwack1234/arabic-dictionary-nextjs

# 5. Publish to npm
npm login
npm publish --access public

# 6. Verify publication
npm view @dwack1234/arabic-dictionary-nextjs

# 7. Test installation
npm install @dwack1234/arabic-dictionary-nextjs@1.0.0
```

### 11.4 Version Management

**Semantic Versioning:**
- `1.0.0` - Initial release
- `1.0.x` - Bug fixes
- `1.x.0` - New features (backward compatible)
- `x.0.0` - Breaking changes

**Release Process:**
```bash
# Bug fix
npm version patch
git push --tags

# New feature
npm version minor
git push --tags

# Breaking change
npm version major
git push --tags
```

---

## 12. Timeline & Milestones

### Week 1: Core Development
- **Days 1-2**: Project setup, API client, types
- **Days 3-4**: Search functionality, basic UI
- **Days 5-7**: Audio integration, result display

**Milestone 1:** ✅ Working search with audio playback

---

### Week 2: Enhanced Features
- **Days 8-9**: Word forms, similar words
- **Days 10-11**: Pagination, settings
- **Days 12-14**: Polish, optimization, keyboard shortcuts

**Milestone 2:** ✅ Full-featured standalone component

---

### Week 3: Testing & Documentation
- **Days 15-16**: Unit tests
- **Days 17-18**: Integration tests, accessibility
- **Days 19-21**: Documentation, examples, README

**Milestone 3:** ✅ Production-ready component with tests

---

### Week 4: Publication & Integration
- **Days 22-23**: Build system, npm publication
- **Days 24-25**: Keyboard integration
- **Days 26-28**: Integration testing, documentation updates

**Milestone 4:** ✅ Published to npm, integrated into keyboard

---

## 13. Success Metrics

### Technical Metrics
- ✅ Test coverage: >80%
- ✅ Bundle size: <50KB gzipped
- ✅ Search response time: <100ms
- ✅ Audio load time: <200ms
- ✅ Lighthouse score: >90
- ✅ Zero critical accessibility violations

### User Experience Metrics
- ✅ Keyboard navigation support
- ✅ Mobile-responsive design
- ✅ Dark mode support
- ✅ Smooth animations (60fps)
- ✅ Error recovery mechanisms

### Documentation Metrics
- ✅ Complete API documentation
- ✅ 5+ usage examples
- ✅ Integration guide
- ✅ Troubleshooting section
- ✅ TypeScript types exported

---

## 14. Risk Assessment & Mitigation

### Risk 1: API Availability
**Impact:** High  
**Probability:** Medium  
**Mitigation:**
- Implement request timeout (5s)
- Add retry logic with exponential backoff
- Provide clear error messages
- Allow custom API URL configuration
- Cache recent searches locally

### Risk 2: Audio Loading Performance
**Impact:** Medium  
**Probability:** Medium  
**Mitigation:**
- Lazy-load audio files on demand
- Implement audio preloading for visible entries
- Add loading indicators
- Provide fallback for audio failures
- Optimize audio file caching

### Risk 3: Bundle Size
**Impact:** Medium  
**Probability:** Low  
**Mitigation:**
- Tree-shaking support
- Code splitting for large features
- Minimize dependencies
- Use native browser APIs where possible
- Monitor bundle size in CI

### Risk 4: Browser Compatibility
**Impact:** Medium  
**Probability:** Low  
**Mitigation:**
- Test on all target browsers
- Provide polyfills for missing features
- Progressive enhancement approach
- Clear browser support documentation

---

## 15. Future Enhancements (Post-v1.0.0)

### v1.1.0 - Enhanced Search
- [ ] Search history with localStorage
- [ ] Recent searches dropdown
- [ ] Search suggestions/autocomplete
- [ ] Filter by part of speech
- [ ] Filter by usage frequency

### v1.2.0 - Offline Support
- [ ] Service Worker for offline caching
- [ ] Download dictionary data for offline use
- [ ] Offline audio playback
- [ ] Sync state when back online

### v1.3.0 - Advanced Features
- [ ] Favorites/bookmarks system
- [ ] Word lists and study sets
- [ ] Export to CSV/JSON
- [ ] Print-friendly view
- [ ] Share word definitions

### v2.0.0 - Major Features
- [ ] Arabic-to-English reverse lookup
- [ ] Root-based word exploration
- [ ] Conjugation tables for verbs
- [ ] Example sentences
- [ ] Spaced repetition learning

---

## 16. Appendices

### Appendix A: API Endpoints Reference

| Endpoint | Method | Parameters | Response |
|----------|--------|------------|----------|
| `/health` | GET | None | `{ status, timestamp }` |
| `/api/stats` | GET | None | `{ numberOfDocuments, fieldDistribution }` |
| `/api/search` | GET | `q, limit, offset, filter` | `{ hits, totalHits, query, processingTimeMs }` |
| `/api/words` | GET | `limit, offset, filter` | `{ results, total }` |
| `/api/words/:id` | GET | `id` | `DictionaryEntry` |
| `/api/media/:filename` | GET | `filename` | Audio file (audio/mpeg) |

### Appendix B: TypeScript Type Definitions

```typescript
// Full type definitions exported from package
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
  similarWords: string[];
  forms: WordForm[];
  _formatted?: Partial<DictionaryEntry>;
}

export type PartOfSpeech = 
  | 'noun' 
  | 'verb' 
  | 'adjective' 
  | 'adverb' 
  | 'preposition' 
  | 'interjection' 
  | 'conjunction';

export type UsageFrequency = 
  | 'daily' 
  | 'regularly' 
  | 'occasionally' 
  | 'rarely';

export interface WordForm {
  pr: string;
  tr: string;
  arabic: string;
  form: string;
  sound_id: string;
}

export interface SearchResponse {
  hits: DictionaryEntry[];
  totalHits: number;
  query: string;
  processingTimeMs: number;
}
```

### Appendix C: CSS Class Names

```typescript
// All CSS classes exposed for custom styling
const cssClasses = {
  // Container
  'dict-container': 'Main container',
  'dict-container-standalone': 'Standalone mode',
  'dict-container-integrated': 'Integrated mode',
  
  // Search
  'dict-search-bar': 'Search bar container',
  'dict-search-input': 'Search input field',
  'dict-search-button': 'Search button',
  
  // Results
  'dict-results': 'Results container',
  'dict-results-header': 'Results header',
  'dict-results-list': 'Results list',
  'dict-entry': 'Single entry card',
  'dict-entry-header': 'Entry header',
  'dict-entry-word': 'Word heading',
  'dict-entry-phonetic': 'Phonetic transcription',
  'dict-entry-audio': 'Audio button',
  'dict-entry-translation': 'Arabic translation',
  'dict-entry-metadata': 'Metadata section',
  'dict-entry-forms': 'Word forms section',
  'dict-entry-similar': 'Similar words section',
  
  // States
  'dict-loading': 'Loading state',
  'dict-error': 'Error state',
  'dict-empty': 'Empty state'
};
```

---

## Conclusion

This solution design provides a comprehensive roadmap for building a production-ready Arabic Dictionary component. The phased approach ensures steady progress with clear milestones, while the modular architecture allows for future enhancements and easy maintenance.

**Next Steps:**
1. ✅ Review and approve this solution document
2. 🔲 Receive API endpoint confirmation
3. 🔲 Begin Phase 1: Core Development
4. 🔲 Set up project repository
5. 🔲 Create initial component scaffolding

**Questions for Review:**
- Does the component API meet your requirements?
- Should we add any additional features in v1.0.0?
- Are there specific keyboard integration patterns you prefer?
- Do you want real-time search (debounced) or button-triggered search?
- Should the component support offline functionality in v1.0.0?

---

**Document Version:** 1.0  
**Last Updated:** October 29, 2025  
**Status:** Awaiting Approval  
**Author:** GitHub Copilot  

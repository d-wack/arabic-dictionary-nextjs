# Arabic Dictionary API v2 Documentation

## Overview

The Arabic Dictionary API v2 provides enhanced search capabilities with improved performance, caching, and richer response data. This version introduces new endpoints that return full word objects for similar words and optimized Arabic search functionality.

## Base URL

```
http://localhost:3001
```

## Features

- **Enhanced Search Responses**: Full similar words objects instead of just IDs
- **Redis Caching**: 60-70% performance improvement with intelligent caching
- **Arabic-Optimized Search**: Specialized endpoint for Arabic text search
- **Bidirectional Translation**: English ↔ Arabic with proper linking
- **Backward Compatibility**: Original v1 endpoints remain unchanged

## Endpoints

### 1. Enhanced Search

**Endpoint:** `GET /api/v2/search`

**Description:** Enhanced search with full similar words objects and improved performance.

**Parameters:**
- `q` (string, required): Search query (English or Arabic)
- `limit` (number, optional): Number of results to return (default: 20, max: 100)
- `offset` (number, optional): Number of results to skip (default: 0)
- `filter` (string, optional): Meilisearch filter expression

**Example Request:**
```bash
curl "http://localhost:3001/api/v2/search?q=book&limit=5"
```

**Example Response:**
```json
{
  "hits": [
    {
      "id": "1601",
      "english": "book",
      "arabic": "كتاب",
      "phonetic": "kitaeb",
      "partOfSpeech": "noun",
      "notes": "eg novel",
      "thesaurus": "communication: publication",
      "usage": "daily",
      "soundFile": "354.mp3",
      "meaningIds": ["1602"],
      "similarWords": [
        {
          "id": "4683",
          "english": "guide book",
          "arabic": "دليل",
          "phonetic": "daleel",
          "partOfSpeech": "noun",
          "usage": "daily",
          "soundFile": "10560.mp3"
        },
        {
          "id": "2160",
          "english": "manual",
          "arabic": "كتيب",
          "phonetic": "kutayyib",
          "partOfSpeech": "noun",
          "usage": "regularly",
          "soundFile": "5678.mp3"
        }
      ],
      "forms": [
        {
          "pr": "book",
          "tr": "book",
          "arabic": "None",
          "form": "s",
          "sound_id": "354"
        }
      ],
      "language": "English",
      "_formatted": {
        "english": "<mark>book</mark>",
        "arabic": "كتاب",
        "phonetic": "kitaeb"
      }
    }
  ],
  "totalHits": 14,
  "query": "book",
  "processingTimeMs": 1,
  "_cache": "HIT"
}
```

### 2. Arabic-Optimized Search

**Endpoint:** `GET /api/v2/search-arabic`

**Description:** Specialized search endpoint optimized for Arabic text with English translations.

**Parameters:**
- `q` (string, required): Arabic search query
- `limit` (number, optional): Number of results to return (default: 20, max: 100)
- `offset` (number, optional): Number of results to skip (default: 0)

**Example Request:**
```bash
curl "http://localhost:3001/api/v2/search-arabic?q=حملة&limit=3"
```

**Example Response:**
```json
{
  "hits": [
    {
      "id": "13188",
      "arabic": "حملة",
      "english": "campaign",
      "phonetic": "hamla",
      "partOfSpeech": "noun",
      "notes": "",
      "thesaurus": "intellect: planning",
      "usage": "daily",
      "soundFile": "4053.mp3",
      "meaningIds": ["16335"],
      "similarWords": [
        {
          "id": "13188",
          "arabic": "حملة",
          "english": "campaign",
          "phonetic": "hamla",
          "partOfSpeech": "noun",
          "usage": "daily",
          "soundFile": "4053.mp3"
        }
      ],
      "englishTranslation": [
        {
          "id": "16335",
          "english": "campaign",
          "arabic": "حملة",
          "phonetic": "hamla",
          "partOfSpeech": "noun",
          "usage": "daily",
          "soundFile": "4053.mp3"
        }
      ],
      "forms": [
        {
          "pr": "campaign",
          "tr": "campaign",
          "arabic": "None",
          "form": "s",
          "sound_id": "4053"
        }
      ],
      "language": "English",
      "_formatted": {
        "arabic": "حملة",
        "english": "campaign",
        "phonetic": "<mark>hamla</mark>"
      }
    }
  ],
  "totalHits": 1,
  "query": "حملة",
  "processingTimeMs": 2,
  "_cache": "MISS"
}
```

## Response Fields

### Word Object
- `id` (string): Unique identifier
- `english` (string): English word
- `arabic` (string): Arabic translation
- `phonetic` (string): Phonetic transcription
- `partOfSpeech` (string): Grammatical category
- `notes` (string): Additional notes
- `thesaurus` (string): Thematic classification
- `usage` (string): Frequency of use
- `soundFile` (string): Audio file name
- `meaningIds` (array): Related meaning IDs
- `similarWords` (array): Full similar word objects
- `englishTranslation` (array): English translations (Arabic search only)
- `forms` (array): Word forms and variations
- `language` (string): Source language
- `_formatted` (object): Highlighted search results

### Response Metadata
- `totalHits` (number): Total number of matching results
- `query` (string): Original search query
- `processingTimeMs` (number): Response time in milliseconds
- `_cache` (string): Cache status ("HIT", "MISS", or not present)

## Caching

The V2 API includes intelligent Redis caching:

- **Cache Duration**: 1 hour (3600 seconds)
- **Cache Keys**: Based on query parameters and filters
- **Performance**: 60-70% improvement for cached queries
- **Fallback**: Graceful degradation if Redis is unavailable

## Error Handling

The API returns appropriate HTTP status codes:

- `200 OK`: Successful request
- `400 Bad Request`: Invalid parameters
- `500 Internal Server Error`: Server error

**Error Response Format:**
```json
{
  "error": "Error message description"
}
```

## Performance

- **Cached Queries**: Sub-millisecond response times
- **Uncached Queries**: 1-5ms typical response time
- **Similar Words Resolution**: 5 words per result (limited for performance)
- **Memory Usage**: Optimized with Redis caching

## Usage Examples

### Basic English Search
```bash
curl "http://localhost:3001/api/v2/search?q=hello&limit=3"
```

### Arabic Search with Similar Words
```bash
curl "http://localhost:3001/api/v2/search?q=مرحبا&limit=2"
```

### Filtered Search
```bash
curl "http://localhost:3001/api/v2/search?q=book&filter=partOfSpeech = 'noun'&limit=5"
```

### Arabic-Optimized Search
```bash
curl "http://localhost:3001/api/v2/search-arabic?q=شكرا&limit=3"
```

## Migration from v1

The V2 API is fully backward compatible. To migrate:

1. **Replace endpoint URLs**: Change `/api/search` to `/api/v2/search`
2. **Update response handling**: Process `similarWords` as full objects instead of IDs
3. **Add new fields**: Handle `englishTranslation` for Arabic searches
4. **Implement caching**: Use `_cache` field for performance monitoring

## Technical Details

### Similar Words Resolution
- Fetches up to 5 similar words per result
- Individual document retrieval for reliability
- Graceful error handling for missing words

### Arabic Translation Linking
- Uses `meaningIds` to link English and Arabic entries
- Two-pass data processing for accurate translations
- Supports both Egyptian Arabic and Modern Standard Arabic

### Redis Configuration
- **Host**: `redis` (Docker service name)
- **Port**: `6379`
- **Key Format**: `v2:search:{hash}`
- **TTL**: 3600 seconds

## Support

For issues or questions about the V2 API, please check:
1. API health: `GET /health`
2. Service status: `GET /api/stats`
3. Container logs: `docker compose logs api`

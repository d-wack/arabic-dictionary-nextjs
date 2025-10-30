# Dictionary API V3 Documentation

## Overview

The Dictionary API V3 is a comprehensive REST API for managing a bilingual English-Arabic dictionary with advanced features including unified search, CRUD operations, and automatic picture linking across related words.

## Base URL
```
http://localhost:3001
```

## Key Features

- **Unified Search**: Single endpoint for searching both English and Arabic words
- **CRUD Operations**: Full Create, Read, Update, Delete functionality
- **Bidirectional Linking**: Automatic linking of related English and Arabic words via `meaningIds`
- **Picture Management**: Add, update, or remove pictures that automatically link to all related words
- **Direct ID Lookup**: Fast word retrieval by ID
- **Pagination**: Support for large datasets
- **Caching**: Redis-based caching for improved performance

## Authentication

No authentication required for this API.

## Response Format

All responses follow a consistent JSON format:

### Success Response
```json
{
  "message": "Operation successful",
  "data": { ... },
  "metadata": { ... }
}
```

### Error Response
```json
{
  "error": "Error description",
  "details": { ... }
}
```

## Endpoints

### 1. Unified Search

Search for words in both English and Arabic with a single endpoint.

#### `GET /api/v3/search`

**Parameters:**
- `q` (string, required): Search query (English or Arabic)
- `limit` (number, optional): Maximum results per language (default: 20)
- `offset` (number, optional): Number of results to skip (default: 0)

**Example Request:**
```bash
GET /api/v3/search?q=dog&limit=10
```

**Example Response:**
```json
{
  "query": "dog",
  "englishWords": [
    {
      "id": "3241",
      "english": "dog",
      "arabic": "كـَلب",
      "phonetic": "kalb",
      "partOfSpeech": "noun",
      "language": "English",
      "meaningIds": ["3242"],
      "pictureUrl": "https://example.com/dog.jpg",
      "pictureAlt": "A friendly dog",
      "pictureCaption": "A domestic dog",
      "forms": [...]
    }
  ],
  "arabicWords": [
    {
      "id": "3242",
      "arabic": "كـَلب",
      "english": "dog",
      "phonetic": "kalb",
      "partOfSpeech": "noun",
      "language": "Arabic",
      "meaningIds": ["3241"],
      "pictureUrl": "https://example.com/dog.jpg",
      "pictureAlt": "A friendly dog",
      "pictureCaption": "A domestic dog",
      "forms": [...]
    }
  ],
  "totalResults": 2,
  "processingTimeMs": 15
}
```

### 2. Get Word by ID

Retrieve a specific word by its ID.

#### `GET /api/v3/words/:id`

**Parameters:**
- `id` (string, required): Word ID

**Example Request:**
```bash
GET /api/v3/words/3241
```

**Example Response:**
```json
{
  "id": "3241",
  "english": "dog",
  "arabic": "كـَلب",
  "phonetic": "kalb",
  "partOfSpeech": "noun",
  "language": "English",
  "meaningIds": ["3242"],
  "pictureUrl": "https://example.com/dog.jpg",
  "pictureAlt": "A friendly dog",
  "pictureCaption": "A domestic dog",
  "forms": [...],
  "notes": "",
  "thesaurus": "environment: animals",
  "usage": "daily",
  "soundFile": "2727.mp3",
  "similarWords": ["3241", "25667", "16744"]
}
```

### 3. Create New Word

Create a new word entry.

#### `POST /api/v3/words`

**Request Body:**
```json
{
  "english": "cat",
  "arabic": "قط",
  "phonetic": "qit",
  "partOfSpeech": "noun",
  "language": "English",
  "forms": [
    {
      "pr": "cat",
      "tr": "cat",
      "form": "s",
      "sound_id": "3001"
    }
  ],
  "notes": "A small domesticated carnivorous mammal",
  "thesaurus": "environment: animals",
  "usage": "daily"
}
```

**Example Response:**
```json
{
  "message": "Word created successfully",
  "word": {
    "id": "new_id_123",
    "english": "cat",
    "arabic": "قط",
    "phonetic": "qit",
    "partOfSpeech": "noun",
    "language": "English",
    "meaningIds": [],
    "createdAt": "2025-10-29T20:00:00.000Z"
  }
}
```

### 4. Update Word

Update an existing word.

#### `PUT /api/v3/words/:id`

**Request Body:**
```json
{
  "english": "updated cat",
  "phonetic": "updated qit",
  "notes": "Updated description"
}
```

**Example Response:**
```json
{
  "message": "Word updated successfully",
  "word": {
    "id": "3241",
    "english": "updated cat",
    "arabic": "قط",
    "phonetic": "updated qit",
    "notes": "Updated description",
    "updatedAt": "2025-10-29T20:00:00.000Z"
  }
}
```

### 5. Delete Word

Delete a word and all its relationships.

#### `DELETE /api/v3/words/:id`

**Example Response:**
```json
{
  "message": "Word deleted successfully",
  "id": "3241"
}
```

### 6. Get All Words

Retrieve all words with pagination and optional filtering.

#### `GET /api/v3/words`

**Parameters:**
- `limit` (number, optional): Maximum results (default: 20)
- `offset` (number, optional): Number of results to skip (default: 0)
- `language` (string, optional): Filter by language ("English" or "Arabic")

**Example Request:**
```bash
GET /api/v3/words?limit=10&offset=0&language=English
```

**Example Response:**
```json
{
  "words": [
    {
      "id": "3241",
      "english": "dog",
      "arabic": "كـَلب",
      "language": "English",
      "meaningIds": ["3242"]
    }
  ],
  "totalWords": 1000,
  "limit": 10,
  "offset": 0
}
```

### 7. Link Words

Create a bidirectional relationship between two words.

#### `POST /api/v3/words/:id/link`

**Request Body:**
```json
{
  "targetId": "3242"
}
```

**Example Response:**
```json
{
  "message": "Words linked successfully",
  "word1": {
    "id": "3241",
    "meaningIds": ["3242"]
  },
  "word2": {
    "id": "3242",
    "meaningIds": ["3241"]
  }
}
```

### 8. Unlink Words

Remove the relationship between two words.

#### `POST /api/v3/words/:id/unlink`

**Request Body:**
```json
{
  "targetId": "3242"
}
```

**Example Response:**
```json
{
  "message": "Words unlinked successfully",
  "word1": {
    "id": "3241",
    "meaningIds": []
  },
  "word2": {
    "id": "3242",
    "meaningIds": []
  }
}
```

## Picture Management

### 9. Add Picture to Word

Add a picture that will be automatically linked to all related words.

#### `POST /api/v3/words/:id/picture`

**Request Body:**
```json
{
  "pictureUrl": "https://example.com/dog-image.jpg",
  "pictureAlt": "A friendly dog",
  "pictureCaption": "A domestic dog, man's best friend"
}
```

**Example Response:**
```json
{
  "message": "Picture added successfully to all related words",
  "picture": {
    "pictureUrl": "https://example.com/dog-image.jpg",
    "pictureAlt": "A friendly dog",
    "pictureCaption": "A domestic dog, man's best friend",
    "pictureAddedAt": "2025-10-29T20:00:00.000Z"
  },
  "linkedWords": 2,
  "wordIds": ["3241", "3242"]
}
```

### 10. Update Picture

Update a picture for a word and all its related words.

#### `PUT /api/v3/words/:id/picture`

**Request Body:**
```json
{
  "pictureUrl": "https://example.com/better-dog-image.jpg",
  "pictureAlt": "A very friendly dog",
  "pictureCaption": "Updated: A domestic dog, man's best friend"
}
```

**Example Response:**
```json
{
  "message": "Picture updated successfully for all related words",
  "picture": {
    "pictureUrl": "https://example.com/better-dog-image.jpg",
    "pictureAlt": "A very friendly dog",
    "pictureCaption": "Updated: A domestic dog, man's best friend",
    "pictureUpdatedAt": "2025-10-29T20:00:00.000Z"
  },
  "linkedWords": 2,
  "wordIds": ["3241", "3242"]
}
```

### 11. Remove Picture

Remove a picture from a word and all its related words.

#### `DELETE /api/v3/words/:id/picture`

**Example Response:**
```json
{
  "message": "Picture removed successfully from all related words",
  "linkedWords": 2,
  "wordIds": ["3241", "3242"]
}
```

## Data Structure

### Word Object
```json
{
  "id": "string",
  "english": "string",
  "arabic": "string",
  "phonetic": "string",
  "partOfSpeech": "string",
  "language": "string",
  "meaningIds": ["string"],
  "pictureUrl": "string",
  "pictureAlt": "string",
  "pictureCaption": "string",
  "pictureAddedAt": "string",
  "pictureUpdatedAt": "string",
  "pictureRemovedAt": "string",
  "forms": [
    {
      "pr": "string",
      "tr": "string",
      "form": "string",
      "sound_id": "string"
    }
  ],
  "notes": "string",
  "thesaurus": "string",
  "usage": "string",
  "soundFile": "string",
  "similarWords": ["string"],
  "createdAt": "string",
  "updatedAt": "string"
}
```

## Error Handling

### Common Error Codes

- `400 Bad Request`: Invalid request parameters or missing required fields
- `404 Not Found`: Word or resource not found
- `500 Internal Server Error`: Server-side error

### Example Error Response
```json
{
  "error": "Word not found",
  "details": {
    "id": "invalid_id",
    "timestamp": "2025-10-29T20:00:00.000Z"
  }
}
```

## Performance Notes

- **Caching**: Search results are cached in Redis for improved performance
- **Pagination**: Use `limit` and `offset` parameters for large datasets
- **Direct ID Lookup**: Use `/api/v3/words/:id` for fastest word retrieval
- **Batch Operations**: Picture operations automatically update all related words

## Rate Limiting

No rate limiting is currently implemented. Consider implementing rate limiting for production use.

## Changelog

### V3.0.0
- Complete rewrite of API endpoints
- Unified search functionality
- Full CRUD operations
- Picture management with automatic linking
- Direct ID lookup for improved performance
- Bidirectional word linking via meaningIds
- Redis caching integration

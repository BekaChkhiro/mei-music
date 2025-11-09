# YouTube API Integration Guide

## Overview

This YouTube Music PWA uses the YouTube Data API v3 to search for and display music videos. The implementation includes advanced features like caching, search filters, voice search, and infinite scrolling.

## Setup

### 1. Get YouTube API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **YouTube Data API v3**
4. Go to **Credentials** and create an API key
5. (Optional) Restrict the API key to YouTube Data API v3 and your domain

### 2. Configure Environment Variables

Update your `.env` file:

```env
VITE_YOUTUBE_API_KEY=YOUR_API_KEY_HERE
VITE_APP_URL=http://localhost:5173
```

## Features Implemented

### YouTube Service (`src/services/youtube.ts`)

The `YouTubeService` class provides the following methods:

#### Search Methods

- **`searchVideos(query, filters, pageToken)`**
  - Searches for videos with advanced filtering
  - Supports pagination with pageToken
  - Filters: duration, upload date, sort order
  - Returns: SearchResult with videos and pagination info

- **`searchPlaylists(query, maxResults)`**
  - Searches for YouTube playlists
  - Returns: Array of playlist items

- **`searchByCategory(category)`**
  - Search videos by music category/genre
  - Returns: Array of Video objects

#### Video Methods

- **`getVideoDetails(videoId)`**
  - Fetches detailed information for a specific video
  - Includes statistics and content details
  - Returns: VideoDetails object

- **`getVideoBatch(videoIds)`**
  - Fetches details for multiple videos at once
  - Batches requests for efficiency (max 50 per request)
  - Returns: Array of Video objects

- **`getRelatedVideos(videoId, maxResults)`**
  - Finds videos related to a specific video
  - Returns: Array of Video objects

#### Discovery Methods

- **`getTrendingMusic(regionCode, maxResults)`**
  - Fetches trending music videos for a region
  - Cached for 1 hour
  - Returns: Array of Video objects

- **`getMusicCategories()`**
  - Returns list of music genres/categories
  - Includes: Pop, Rock, Hip Hop, Electronic, etc.

- **`getChannelVideos(channelId, maxResults)`**
  - Fetches videos from a specific channel
  - Returns: Array of Video objects

- **`getPlaylistItems(playlistId, pageToken)`**
  - Fetches videos from a playlist
  - Supports pagination
  - Returns: PlaylistItems with videos and pagination

### Caching System (`src/services/storage.ts`)

The app uses IndexedDB for efficient caching:

#### Cache Strategy

- **Search Results**: 5 minutes TTL
- **Video Metadata**: 1 hour TTL
- **Trending Data**: 1 hour TTL
- **Thumbnails**: Stored as blobs
- **Search History**: Last 50 searches

#### Storage Service Methods

- `set<T>(store, key, value, ttl)` - Store data with TTL
- `get<T>(store, key)` - Retrieve data (returns null if expired)
- `delete(store, key)` - Delete specific entry
- `clear(store)` - Clear entire store
- `clearAll()` - Clear all caches
- `getStorageEstimate()` - Check storage usage and quota

#### Search History

- `addSearchHistory(query, filters)` - Add search to history
- `getSearchHistory(limit)` - Get recent searches
- `clearSearchHistory()` - Clear all history

### Search Features

#### 1. Debounced Search

Implemented in `src/hooks/useDebounce.ts`:

```typescript
const debouncedQuery = useDebounce(query, 500);
```

- 500ms delay to reduce API calls
- Updates automatically when user stops typing

#### 2. Search Filters

Available filters in `SearchFilters` component:

- **Duration**
  - Any duration
  - Short (< 4 minutes)
  - Medium (4-20 minutes)
  - Long (> 20 minutes)

- **Upload Date**
  - Any time
  - Today
  - This week
  - This month
  - This year

- **Sort By**
  - Relevance
  - Upload date
  - View count
  - Rating

#### 3. Voice Search

Implemented using Web Speech API:

```typescript
const { isSupported, isListening, transcript, startListening, stopListening } = useVoiceSearch();
```

Features:
- Browser speech recognition
- Real-time transcript
- Auto-search when speech ends
- Visual feedback while listening

#### 4. Infinite Scroll

Intersection Observer based pagination:

```typescript
const infiniteScrollRef = useInfiniteScroll(handleLoadMore, {
  threshold: 0.5,
  rootMargin: '200px'
});
```

- Automatic loading when scrolling near bottom
- Manual "Load More" button as fallback
- Prevents duplicate requests

#### 5. Search History

- Stores last 50 searches
- Shows recent searches when search bar is empty
- Click to re-execute previous search
- Clear all history option

### Performance Optimizations

#### 1. Lazy Loading Images

```typescript
<img loading="lazy" onLoad={() => setImageLoaded(true)} />
```

- Progressive image loading
- Skeleton screens while loading
- Fade-in animation on load

#### 2. Request Batching

```typescript
const batches = batchArray(videoIds, 50);
// Process in batches to respect API limits
```

- Groups video IDs into batches of 50
- Reduces number of API calls
- Respects YouTube API limits

#### 3. Retry with Backoff

```typescript
retryWithBackoff(async () => fetch(...), 3, 1000)
```

- Automatically retries failed requests
- Exponential backoff (1s, 2s, 4s)
- Handles transient errors

#### 4. Network-Aware Thumbnails

```typescript
getThumbnailUrl(thumbnails, quality)
```

- Selects thumbnail quality based on network speed
- High quality on 4G
- Medium quality on 3G
- Low quality on 2G/slow connections

#### 5. Cache-First Strategy

- Checks IndexedDB before making API calls
- Returns cached data instantly
- Updates cache in background
- Reduces API quota usage

### Video Card Features

Each video card includes:

- **Thumbnail**: Lazy-loaded with skeleton loader
- **Duration Badge**: Shows video length
- **Title**: Truncated to 2 lines
- **Channel Name**: With clickable link
- **View Count**: Formatted (1.2M views)
- **Upload Date**: Relative time (2 days ago)
- **More Options Menu**:
  - Add to queue
  - Add to playlist
  - Share (native share or copy link)

### Error Handling

#### Quota Management

```typescript
getQuotaUsage(): { used, limit, percentage }
```

- Tracks API calls
- Daily quota limit: 10,000 units
- Warning when approaching limit

#### Error States

- Network errors with retry button
- Quota exceeded messages
- Empty results state
- Generic error fallback

#### Retry Logic

```typescript
if (isQuotaError(error)) {
  // Show quota exceeded message
} else {
  // Show retry button
}
```

## Usage Examples

### Basic Search

```typescript
import { youtubeService } from '@services/youtube';

const results = await youtubeService.searchVideos('lofi hip hop', {
  sortBy: 'viewCount',
  duration: 'medium'
});
```

### Get Trending Music

```typescript
const trending = await youtubeService.getTrendingMusic('US', 25);
```

### Search with Filters

```typescript
const filters = {
  duration: 'short',
  uploadDate: 'week',
  sortBy: 'date'
};

const results = await youtubeService.searchVideos('jazz', filters);
```

### Pagination

```typescript
// First page
const result = await youtubeService.searchVideos('rock music');

// Next page
const nextPage = await youtubeService.searchVideos(
  'rock music',
  {},
  result.nextPageToken
);
```

## API Quota Considerations

Each API call consumes quota units:

- **Search**: 100 units per request
- **Videos (list)**: 1 unit per request
- **Playlists**: 1 unit per request

Daily quota: 10,000 units = ~100 searches per day

### Optimization Strategies

1. **Caching**: Reduces repeat API calls
2. **Batching**: Fetch multiple videos in one call
3. **Lazy Loading**: Only load what's visible
4. **Debouncing**: Prevents excessive search calls

## Troubleshooting

### API Key Issues

If you see "API key not valid" error:
1. Verify the API key in `.env`
2. Check if YouTube Data API v3 is enabled
3. Verify API key restrictions

### Quota Exceeded

If you hit the quota limit:
1. Check usage: `youtubeService.getQuotaUsage()`
2. Wait until midnight Pacific Time (quota resets)
3. Request quota increase in Google Cloud Console

### CORS Errors

YouTube API should not have CORS issues as it supports cross-origin requests. If you encounter CORS:
1. Verify you're using the correct API endpoint
2. Check that the API key is properly configured
3. Ensure you're making requests from allowed origins (if restricted)

## Best Practices

1. **Always cache results** to minimize API calls
2. **Use debouncing** for search inputs
3. **Batch video details** requests when possible
4. **Monitor quota usage** regularly
5. **Implement error boundaries** for graceful failures
6. **Use skeleton loaders** for better UX
7. **Lazy load images** to improve performance
8. **Handle offline mode** gracefully

## Future Enhancements

- [ ] User playlists and favorites
- [ ] Audio-only playback
- [ ] Download for offline playback
- [ ] Lyrics integration
- [ ] Music recommendations based on listening history
- [ ] Social sharing features
- [ ] Collaborative playlists

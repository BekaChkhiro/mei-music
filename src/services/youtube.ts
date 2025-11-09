import type { Video, SearchResult, VideoDetails, PlaylistItems, SearchFilters } from '@/types';
import { formatDuration, parseDurationToSeconds, generateCacheKey, batchArray, retryWithBackoff } from '@/utils';
import { storageService } from './storage';

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || '';
const API_BASE_URL = 'https://www.googleapis.com/youtube/v3';
const MAX_RESULTS = 25;
const CACHE_TTL = {
  SEARCH: 5 * 60 * 1000, // 5 minutes
  VIDEO: 60 * 60 * 1000, // 1 hour
  TRENDING: 60 * 60 * 1000 // 1 hour
};

class YouTubeService {
  private requestCount = 0;
  private quotaLimit = 10000; // Daily quota

  private async fetchAPI<T>(endpoint: string, params: Record<string, string>): Promise<T> {
    const url = new URL(`${API_BASE_URL}/${endpoint}`);
    url.searchParams.append('key', API_KEY);

    Object.entries(params).forEach(([key, value]) => {
      if (value) url.searchParams.append(key, value);
    });

    this.requestCount++;

    return retryWithBackoff(async () => {
      const response = await fetch(url.toString());

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('YouTube API quota exceeded. Please try again later.');
        }
        throw new Error(`YouTube API error: ${response.statusText}`);
      }

      return response.json();
    });
  }

  private mapVideoItem(item: any): Video {
    const snippet = item.snippet || {};
    const statistics = item.statistics || {};
    const contentDetails = item.contentDetails || {};

    return {
      id: item.id?.videoId || item.id || '',
      title: snippet.title || '',
      artist: snippet.channelTitle || '',
      channelTitle: snippet.channelTitle || '',
      channelId: snippet.channelId || '',
      thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || '',
      thumbnails: {
        default: snippet.thumbnails?.default?.url,
        medium: snippet.thumbnails?.medium?.url,
        high: snippet.thumbnails?.high?.url,
        maxres: snippet.thumbnails?.maxres?.url
      },
      duration: contentDetails.duration ? formatDuration(contentDetails.duration) : '0:00',
      durationSeconds: contentDetails.duration ? parseDurationToSeconds(contentDetails.duration) : 0,
      publishedAt: snippet.publishedAt || new Date().toISOString(),
      viewCount: statistics.viewCount,
      likeCount: statistics.likeCount,
      description: snippet.description,
      tags: snippet.tags,
      categoryId: snippet.categoryId
    };
  }

  async searchVideos(
    query: string,
    filters: SearchFilters = {},
    pageToken?: string
  ): Promise<SearchResult> {
    // Check cache first
    const cacheKey = generateCacheKey('search', query, filters, pageToken || '');
    const cached = await storageService.get<SearchResult>(
      storageService.getStores().searchResults,
      cacheKey
    );

    if (cached) {
      return cached;
    }

    const params: Record<string, string> = {
      part: 'snippet',
      q: query,
      type: filters.type || 'video',
      maxResults: MAX_RESULTS.toString(),
      videoCategoryId: '10', // Music category
      order: this.mapSortOrder(filters.sortBy)
    };

    if (pageToken) params.pageToken = pageToken;
    if (filters.duration) params.videoDuration = this.mapDuration(filters.duration);
    if (filters.uploadDate) params.publishedAfter = this.mapPublishedAfter(filters.uploadDate);

    const response = await this.fetchAPI<any>('search', params);

    // Get video IDs to fetch details
    const videoIds = response.items.map((item: any) => item.id.videoId).filter(Boolean);

    // Fetch video details in batches
    const videos = await this.getVideoBatch(videoIds);

    const result: SearchResult = {
      videos,
      nextPageToken: response.nextPageToken,
      prevPageToken: response.prevPageToken,
      totalResults: response.pageInfo?.totalResults || 0,
      pageInfo: response.pageInfo
    };

    // Cache the result
    await storageService.set(
      storageService.getStores().searchResults,
      cacheKey,
      result,
      CACHE_TTL.SEARCH
    );

    return result;
  }

  async getVideoDetails(videoId: string): Promise<VideoDetails> {
    // Check cache first
    const cached = await storageService.get<VideoDetails>(
      storageService.getStores().videoMetadata,
      videoId
    );

    if (cached) {
      return cached;
    }

    const params = {
      part: 'snippet,contentDetails,statistics',
      id: videoId
    };

    const response = await this.fetchAPI<any>('videos', params);

    if (!response.items || response.items.length === 0) {
      throw new Error('Video not found');
    }

    const item = response.items[0];
    const video = this.mapVideoItem(item) as VideoDetails;

    video.statistics = {
      viewCount: item.statistics?.viewCount || '0',
      likeCount: item.statistics?.likeCount || '0',
      commentCount: item.statistics?.commentCount || '0'
    };

    video.contentDetails = {
      duration: item.contentDetails?.duration || 'PT0S',
      definition: item.contentDetails?.definition || 'sd',
      caption: item.contentDetails?.caption || 'false'
    };

    // Cache the result
    await storageService.set(
      storageService.getStores().videoMetadata,
      videoId,
      video,
      CACHE_TTL.VIDEO
    );

    return video;
  }

  async getVideoBatch(videoIds: string[]): Promise<Video[]> {
    if (videoIds.length === 0) return [];

    // Split into batches of 50 (API limit)
    const batches = batchArray(videoIds, 50);
    const allVideos: Video[] = [];

    for (const batch of batches) {
      const params = {
        part: 'snippet,contentDetails,statistics',
        id: batch.join(',')
      };

      const response = await this.fetchAPI<any>('videos', params);
      const videos = response.items?.map((item: any) => this.mapVideoItem(item)) || [];
      allVideos.push(...videos);
    }

    return allVideos;
  }

  async getRelatedVideos(videoId: string, maxResults: number = 10): Promise<Video[]> {
    const params = {
      part: 'snippet',
      relatedToVideoId: videoId,
      type: 'video',
      maxResults: maxResults.toString(),
      videoCategoryId: '10'
    };

    const response = await this.fetchAPI<any>('search', params);
    const videoIds = response.items.map((item: any) => item.id.videoId).filter(Boolean);

    return this.getVideoBatch(videoIds);
  }

  async getTrendingMusic(regionCode: string = 'US', maxResults: number = 25): Promise<Video[]> {
    // Check cache first
    const cacheKey = `trending_${regionCode}`;
    const cached = await storageService.get<Video[]>(
      storageService.getStores().trending,
      cacheKey
    );

    if (cached) {
      return cached;
    }

    const params = {
      part: 'snippet,contentDetails,statistics',
      chart: 'mostPopular',
      regionCode,
      videoCategoryId: '10', // Music category
      maxResults: maxResults.toString()
    };

    const response = await this.fetchAPI<any>('videos', params);
    const videos = response.items?.map((item: any) => this.mapVideoItem(item)) || [];

    // Cache the result
    await storageService.set(
      storageService.getStores().trending,
      cacheKey,
      videos,
      CACHE_TTL.TRENDING
    );

    return videos;
  }

  async getPlaylistItems(playlistId: string, pageToken?: string): Promise<PlaylistItems> {
    const params: Record<string, string> = {
      part: 'snippet,contentDetails',
      playlistId,
      maxResults: '50'
    };

    if (pageToken) params.pageToken = pageToken;

    const response = await this.fetchAPI<any>('playlistItems', params);

    // Get video IDs to fetch full details
    const videoIds = response.items
      .map((item: any) => item.contentDetails?.videoId)
      .filter(Boolean);

    const videos = await this.getVideoBatch(videoIds);

    return {
      items: videos,
      nextPageToken: response.nextPageToken,
      pageInfo: response.pageInfo
    };
  }

  async searchPlaylists(query: string, maxResults: number = 10): Promise<any[]> {
    const params = {
      part: 'snippet',
      q: query,
      type: 'playlist',
      maxResults: maxResults.toString()
    };

    const response = await this.fetchAPI<any>('search', params);
    return response.items || [];
  }

  async getChannelVideos(channelId: string, maxResults: number = 25): Promise<Video[]> {
    const params = {
      part: 'snippet',
      channelId,
      type: 'video',
      order: 'date',
      maxResults: maxResults.toString(),
      videoCategoryId: '10'
    };

    const response = await this.fetchAPI<any>('search', params);
    const videoIds = response.items.map((item: any) => item.id.videoId).filter(Boolean);

    return this.getVideoBatch(videoIds);
  }

  async getMusicCategories(): Promise<{ id: string; name: string }[]> {
    return [
      { id: 'pop', name: 'Pop' },
      { id: 'rock', name: 'Rock' },
      { id: 'hip-hop', name: 'Hip Hop' },
      { id: 'electronic', name: 'Electronic' },
      { id: 'classical', name: 'Classical' },
      { id: 'jazz', name: 'Jazz' },
      { id: 'r&b', name: 'R&B' },
      { id: 'country', name: 'Country' },
      { id: 'indie', name: 'Indie' },
      { id: 'metal', name: 'Metal' }
    ];
  }

  async searchByCategory(category: string): Promise<Video[]> {
    return this.searchVideos(`${category} music`, { sortBy: 'viewCount' }).then(
      (result) => result.videos
    );
  }

  private mapSortOrder(sortBy?: string): string {
    const orderMap: Record<string, string> = {
      relevance: 'relevance',
      date: 'date',
      viewCount: 'viewCount',
      rating: 'rating'
    };
    return orderMap[sortBy || 'relevance'] || 'relevance';
  }

  private mapDuration(duration: string): string {
    const durationMap: Record<string, string> = {
      any: 'any',
      short: 'short', // < 4 minutes
      medium: 'medium', // 4-20 minutes
      long: 'long' // > 20 minutes
    };
    return durationMap[duration] || 'any';
  }

  private mapPublishedAfter(uploadDate: string): string {
    const now = new Date();
    const map: Record<string, Date> = {
      today: new Date(now.setHours(0, 0, 0, 0)),
      week: new Date(now.setDate(now.getDate() - 7)),
      month: new Date(now.setMonth(now.getMonth() - 1)),
      year: new Date(now.setFullYear(now.getFullYear() - 1))
    };

    const date = map[uploadDate];
    return date ? date.toISOString() : '';
  }

  getQuotaUsage(): { used: number; limit: number; percentage: number } {
    const percentage = (this.requestCount / this.quotaLimit) * 100;
    return {
      used: this.requestCount,
      limit: this.quotaLimit,
      percentage
    };
  }

  resetQuotaCounter(): void {
    this.requestCount = 0;
  }
}

export const youtubeService = new YouTubeService();

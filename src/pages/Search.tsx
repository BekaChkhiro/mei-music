import { useState, useEffect, useRef } from 'react';
import {
  SearchFilters,
  SearchHistory,
  VideoCard
} from '@components/search';
import { Modal, Button } from '@components/common';
import { useDebounce, useInfiniteScroll, useVoiceSearch, useSearchHistory } from '@hooks/index';
import { usePlayer } from '@/contexts/PlayerContext';
import { youtubeService } from '@services/youtube';
import type { Video, SearchFilters as Filters, SearchResult } from '@/types';
import {
  Mic,
  MicOff,
  SlidersHorizontal,
  Search as SearchIcon,
  AlertCircle,
  SearchX,
  Loader2,
  RefreshCw
} from 'lucide-react';

export const Search = () => {
  const [query, setQuery] = useState('');
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({
    duration: 'any',
    uploadDate: 'any',
    sortBy: 'relevance'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const debouncedQuery = useDebounce(query, 500);
  const { history, addToHistory, clearHistory } = useSearchHistory();
  const { controls } = usePlayer();
  const {
    isSupported: isVoiceSupported,
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript
  } = useVoiceSearch();

  const hasSearched = useRef(false);

  // Handle voice search transcript
  useEffect(() => {
    if (transcript && !isListening) {
      setQuery(transcript);
      resetTranscript();
    }
  }, [transcript, isListening, resetTranscript]);

  // Handle debounced search
  useEffect(() => {
    if (debouncedQuery.trim()) {
      handleSearch(debouncedQuery);
    }
  }, [debouncedQuery, filters]);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    try {
      setIsLoading(true);
      setError(null);
      hasSearched.current = true;

      const result = await youtubeService.searchVideos(searchQuery, filters);
      setVideos(result.videos);
      setSearchResult(result);

      // Add to search history
      await addToHistory(searchQuery, filters);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search videos';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadMore = async () => {
    if (!searchResult?.nextPageToken || isLoadingMore) return;

    try {
      setIsLoadingMore(true);
      const result = await youtubeService.searchVideos(
        query,
        filters,
        searchResult.nextPageToken
      );

      setVideos((prev) => [...prev, ...result.videos]);
      setSearchResult(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load more videos';
      console.error('Failed to load more videos:', errorMessage);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const infiniteScrollRef = useInfiniteScroll(handleLoadMore, {
    threshold: 0.5,
    rootMargin: '200px'
  });

  const handleVideoClick = (video: Video) => {
    // Add to queue and play immediately
    controls.addToQueue(video);
    controls.playTrack(video);
  };

  const handleAddToQueue = (video: Video) => {
    controls.addToQueue(video);
  };

  const handleAddToPlaylist = (video: Video) => {
    // TODO: Show playlist selection modal
    console.log('Add to playlist:', video.title);
  };

  const handleShare = async (video: Video) => {
    const url = `https://youtube.com/watch?v=${video.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: video.title,
          text: `Check out this song: ${video.title}`,
          url
        });
      } catch (err) {
        // User cancelled share
      }
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  const handleFiltersChange = (newFilters: Filters) => {
    setFilters(newFilters);
    if (query.trim()) {
      handleSearch(query);
    }
  };

  const handleHistorySelect = (historyQuery: string) => {
    setQuery(historyQuery);
  };

  const handleClearHistory = async () => {
    await clearHistory();
  };

  const handleVoiceSearch = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="p-4 pb-20">
      {/* Search Bar with Voice */}
      <div className="mb-6">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light-secondary dark:text-text-dark-secondary">
              <SearchIcon className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for songs, artists, or albums..."
              className="input-field pl-11 pr-4"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-light-secondary dark:text-text-dark-secondary hover:text-primary transition-colors"
              >
                <SearchX className="w-5 h-5" />
              </button>
            )}
          </div>

          {isVoiceSupported && (
            <Button
              variant={isListening ? 'primary' : 'secondary'}
              size="md"
              onClick={handleVoiceSearch}
              className="gap-2"
              aria-label="Voice search"
            >
              {isListening ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </Button>
          )}

          <Button
            variant="secondary"
            size="md"
            onClick={() => setShowFilters(true)}
            className="gap-2"
            aria-label="Filters"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </Button>
        </div>

        {isListening && (
          <div className="mt-3 flex items-center gap-2 text-primary">
            <div className="flex gap-1">
              <span className="w-1 h-4 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0ms' }}></span>
              <span className="w-1 h-4 bg-primary rounded-full animate-pulse" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1 h-4 bg-primary rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></span>
            </div>
            <p className="text-sm font-medium">Listening... Speak now!</p>
          </div>
        )}
      </div>

      {/* Search History */}
      {!hasSearched.current && !query && history.length > 0 && (
        <SearchHistory
          history={history}
          onSelectHistory={handleHistorySelect}
          onClearHistory={handleClearHistory}
        />
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-12">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-red-500/10">
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
          </div>
          <h3 className="text-lg font-semibold mb-2">Oops! Something went wrong</h3>
          <p className="text-text-light-secondary dark:text-text-dark-secondary mb-6 max-w-md mx-auto">
            {error}
          </p>
          <Button onClick={() => handleSearch(query)} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Button>
        </div>
      )}

      {/* Search Results */}
      {!error && (
        <div className="space-y-3">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onClick={handleVideoClick}
              onAddToQueue={handleAddToQueue}
              onAddToPlaylist={handleAddToPlaylist}
              onShare={handleShare}
            />
          ))}

          {/* Loading State */}
          {isLoading && (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="card p-4">
                  <div className="flex gap-3">
                    <div className="skeleton w-20 h-20 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-4 w-3/4 rounded" />
                      <div className="skeleton h-3 w-1/2 rounded" />
                      <div className="skeleton h-3 w-1/4 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Load More Trigger */}
          {searchResult?.nextPageToken && !isLoading && (
            <div ref={infiniteScrollRef} className="py-4 text-center">
              {isLoadingMore ? (
                <div className="flex justify-center items-center gap-2 text-primary">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-sm font-medium">Loading more...</span>
                </div>
              ) : (
                <Button onClick={handleLoadMore} variant="secondary" className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Load More
                </Button>
              )}
            </div>
          )}

          {/* No Results */}
          {!isLoading && videos.length === 0 && hasSearched.current && !error && (
            <div className="text-center py-12">
              <div className="flex justify-center mb-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <SearchX className="w-12 h-12 text-primary" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">No results found</h3>
              <p className="text-text-light-secondary dark:text-text-dark-secondary max-w-md mx-auto">
                We couldn't find any songs matching "{query}". Try a different search term or adjust your filters.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Filters Modal */}
      <Modal
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        title="Search Filters"
        size="md"
      >
        <SearchFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onClose={() => setShowFilters(false)}
        />
      </Modal>
    </div>
  );
};

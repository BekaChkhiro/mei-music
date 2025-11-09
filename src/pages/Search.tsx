import { useState, useEffect, useRef } from 'react';
import {
  SearchFilters,
  SearchHistory,
  VideoCard
} from '@components/search';
import { Modal, Button, useToast } from '@components/common';
import { useDebounce, useInfiniteScroll, useVoiceSearch, useSearchHistory } from '@hooks/index';
import { usePlayer } from '@/contexts/PlayerContext';
import { youtubeService } from '@services/youtube';
import type { Video, SearchFilters as Filters, SearchResult } from '@/types';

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
  const { showToast } = useToast();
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
      showToast({ message: errorMessage, type: 'error' });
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
      showToast({ message: errorMessage, type: 'error' });
    } finally {
      setIsLoadingMore(false);
    }
  };

  const infiniteScrollRef = useInfiniteScroll(handleLoadMore, {
    threshold: 0.5,
    rootMargin: '200px'
  });

  const handleVideoClick = (video: Video) => {
    // Play the video immediately
    controls.playTrack(video);
    showToast({ message: `Now playing: ${video.title}`, type: 'success' });
  };

  const handleAddToQueue = (video: Video) => {
    controls.addToQueue(video);
    showToast({ message: `Added "${video.title}" to queue`, type: 'success' });
  };

  const handleAddToPlaylist = (video: Video) => {
    // TODO: Show playlist selection modal
    showToast({ message: `Add "${video.title}" to playlist`, type: 'info' });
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
      showToast({ message: 'Link copied to clipboard!', type: 'success' });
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
    showToast({ message: 'Search history cleared', type: 'success' });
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
      <div className="mb-4">
        <div className="flex space-x-2">
          <div className="flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for songs, artists, or albums..."
              className="input-field"
            />
          </div>

          {isVoiceSupported && (
            <Button
              variant={isListening ? 'primary' : 'secondary'}
              size="md"
              onClick={handleVoiceSearch}
              className="!px-3"
              aria-label="Voice search"
            >
              <span className="text-xl">{isListening ? '🔴' : '🎤'}</span>
            </Button>
          )}

          <Button
            variant="secondary"
            size="md"
            onClick={() => setShowFilters(true)}
            className="!px-3"
            aria-label="Filters"
          >
            <span className="text-xl">⚙️</span>
          </Button>
        </div>

        {isListening && (
          <p className="mt-2 text-sm text-primary">Listening... Speak now!</p>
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
          <span className="text-6xl mb-4 block">⚠️</span>
          <p className="text-text-light-secondary dark:text-text-dark-secondary mb-4">{error}</p>
          <Button onClick={() => handleSearch(query)}>Retry</Button>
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
            <div className="grid grid-cols-1 gap-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="skeleton h-24 rounded-lg" />
              ))}
            </div>
          )}

          {/* Load More Trigger */}
          {searchResult?.nextPageToken && !isLoading && (
            <div ref={infiniteScrollRef} className="py-4 text-center">
              {isLoadingMore ? (
                <div className="skeleton h-24 rounded-lg" />
              ) : (
                <Button onClick={handleLoadMore} variant="secondary">
                  Load More
                </Button>
              )}
            </div>
          )}

          {/* No Results */}
          {!isLoading && videos.length === 0 && hasSearched.current && !error && (
            <div className="text-center py-12">
              <span className="text-6xl mb-4 block">🎵</span>
              <p className="text-text-light-secondary dark:text-text-dark-secondary">
                No results found. Try a different search term.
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

import type { Video } from '@/types';
import { VideoCard } from './VideoCard';

interface SearchResultsProps {
  videos: Video[];
  isLoading: boolean;
  onVideoClick: (video: Video) => void;
}

export const SearchResults = ({ videos, isLoading, onVideoClick }: SearchResultsProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="skeleton h-24 rounded-lg" />
        ))}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <span className="text-6xl mb-4">🎵</span>
        <p className="text-text-light-secondary dark:text-text-dark-secondary">
          No results found. Try searching for something else.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} onClick={onVideoClick} />
      ))}
    </div>
  );
};

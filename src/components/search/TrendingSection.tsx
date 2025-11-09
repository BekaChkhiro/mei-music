import type { Video } from '@/types';
import type { ReactNode } from 'react';
import { Card } from '@components/common';
import { formatViewCount, getThumbnailUrl } from '@/utils';

interface TrendingSectionProps {
  videos: Video[];
  title: ReactNode;
  onVideoClick: (video: Video) => void;
  isLoading?: boolean;
}

export const TrendingSection = ({
  videos,
  title,
  onVideoClick,
  isLoading = false
}: TrendingSectionProps) => {
  if (isLoading) {
    return (
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-4">{title}</h2>
        <div className="flex overflow-x-auto scrollbar-hide space-x-3 pb-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-40">
              <div className="skeleton h-24 rounded-lg mb-2" />
              <div className="skeleton h-4 rounded mb-1" />
              <div className="skeleton h-3 rounded w-3/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (videos.length === 0) {
    return null;
  }

  return (
    <div className="mb-6">
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      <div className="flex overflow-x-auto scrollbar-hide space-x-3 pb-4">
        {videos.map((video) => (
          <Card
            key={video.id}
            hover
            padding="sm"
            onClick={() => onVideoClick(video)}
            className="flex-shrink-0 w-40 cursor-pointer"
          >
            <div className="relative w-full h-24 rounded-lg overflow-hidden bg-background-dark-tertiary mb-2">
              <img
                src={getThumbnailUrl(video.thumbnails) || video.thumbnail}
                alt={video.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute bottom-1 right-1 bg-black bg-opacity-75 text-white text-xs px-1 py-0.5 rounded">
                {video.duration}
              </div>
            </div>
            <h3 className="font-semibold text-sm line-clamp-2 mb-1">{video.title}</h3>
            <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary line-clamp-1">
              {video.channelTitle}
            </p>
            {video.viewCount && (
              <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary mt-1">
                {formatViewCount(video.viewCount)}
              </p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

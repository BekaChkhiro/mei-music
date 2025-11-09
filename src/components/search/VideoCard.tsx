import { useState } from 'react';
import { Card, Button } from '@components/common';
import type { Video } from '@/types';
import { formatViewCount, formatRelativeTime, getThumbnailUrl } from '@/utils';
import { Play, MoreVertical } from 'lucide-react';

interface VideoCardProps {
  video: Video;
  onClick: (video: Video) => void;
  onAddToQueue?: (video: Video) => void;
  onAddToPlaylist?: (video: Video) => void;
  onShare?: (video: Video) => void;
}

export const VideoCard = ({
  video,
  onClick,
  onAddToQueue,
  onAddToPlaylist,
  onShare
}: VideoCardProps) => {
  const [showMenu, setShowMenu] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(!showMenu);
  };

  const handleAction = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation();
    action();
    setShowMenu(false);
  };

  const thumbnailUrl = getThumbnailUrl(video.thumbnails);

  return (
    <Card hover padding="sm" onClick={() => onClick(video)} className="cursor-pointer relative">
      <div className="flex space-x-3">
        <div className="relative flex-shrink-0 w-32 h-20 rounded-lg overflow-hidden bg-background-dark-tertiary">
          {!imageLoaded && (
            <div className="absolute inset-0 skeleton" />
          )}
          <img
            src={thumbnailUrl || video.thumbnail}
            alt={video.title}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageLoaded(true)}
          />
          <div className="absolute bottom-1 right-1 bg-black bg-opacity-75 text-white text-xs px-1 py-0.5 rounded">
            {video.duration}
          </div>
          <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all flex items-center justify-center group">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white rounded-full p-2 shadow-lg">
              <Play className="w-8 h-8 text-primary" fill="currentColor" />
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm line-clamp-2 text-text-light dark:text-text-dark mb-1">
            {video.title}
          </h3>
          <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary line-clamp-1">
            {video.channelTitle}
          </p>
          <div className="flex items-center gap-2 mt-1">
            {video.viewCount && (
              <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                {formatViewCount(video.viewCount)}
              </p>
            )}
            <span className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
              •
            </span>
            <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
              {formatRelativeTime(video.publishedAt)}
            </p>
          </div>
        </div>

        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleMenuClick}
            className="!p-3 !min-h-touch !min-w-touch hover:bg-primary/10 active:scale-95 transition-all"
            aria-label="More options"
          >
            <MoreVertical className="w-5 h-5" />
          </Button>

          {showMenu && (
            <div className="absolute right-0 top-8 bg-background-light dark:bg-background-dark-secondary border border-background-light-tertiary dark:border-background-dark-tertiary rounded-lg shadow-lg z-10 py-1 min-w-[160px]">
              {onAddToQueue && (
                <button
                  onClick={(e) => handleAction(e, () => onAddToQueue(video))}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-background-light-secondary dark:hover:bg-background-dark-tertiary"
                >
                  Add to queue
                </button>
              )}
              {onAddToPlaylist && (
                <button
                  onClick={(e) => handleAction(e, () => onAddToPlaylist(video))}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-background-light-secondary dark:hover:bg-background-dark-tertiary"
                >
                  Add to playlist
                </button>
              )}
              {onShare && (
                <button
                  onClick={(e) => handleAction(e, () => onShare(video))}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-background-light-secondary dark:hover:bg-background-dark-tertiary"
                >
                  Share
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

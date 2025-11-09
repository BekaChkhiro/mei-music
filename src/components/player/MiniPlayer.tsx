import { usePlayer } from '@/contexts/PlayerContext';
import { Button } from '@components/common';
import { getThumbnailUrl } from '@/utils';
import { useState, useRef } from 'react';
import { Queue } from './Queue';
import { Play, Pause, SkipForward, ListMusic } from 'lucide-react';

export const MiniPlayer = () => {
  const { currentTrack, isPlaying, currentTime, duration, queue, controls } = usePlayer();
  const [startY, setStartY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);

  if (!currentTrack) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartY(e.touches[0].clientY);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;

    const currentY = e.touches[0].clientY;
    const diff = startY - currentY;

    if (diff > 50) {
      // Swipe up - expand player
      controls.toggleExpanded();
      setIsDragging(false);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleClick = () => {
    controls.toggleExpanded();
  };

  const handlePlayPause = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      controls.pause();
    } else {
      controls.play();
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    controls.nextTrack();
  };

  const handleProgressClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    controls.seekTo(duration * percentage);
  };

  return (
    <div
      ref={playerRef}
      className="fixed bottom-16 left-0 right-0 z-40 bg-background-light-secondary dark:bg-background-dark-secondary border-t border-background-light-tertiary dark:border-background-dark-tertiary backdrop-blur-lg shadow-lg"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Progress bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1 bg-background-light-tertiary dark:bg-background-dark-tertiary cursor-pointer"
        onClick={handleProgressClick}
      >
        <div
          className="h-full bg-primary transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center px-3 py-2 cursor-pointer" onClick={handleClick}>
        {/* Thumbnail */}
        <div className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-background-dark-tertiary">
          <img
            src={getThumbnailUrl(currentTrack.thumbnails) || currentTrack.thumbnail}
            alt={currentTrack.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Track Info */}
        <div className="flex-1 min-w-0 mx-3">
          <h4 className="font-semibold text-sm truncate text-text-light dark:text-text-dark">
            {currentTrack.title}
          </h4>
          <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary truncate">
            {currentTrack.channelTitle}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePlayPause}
            className="!p-3 !min-h-touch !min-w-touch hover:bg-primary/10 active:scale-95 transition-all"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5" fill="currentColor" />
            ) : (
              <Play className="w-5 h-5" fill="currentColor" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleNext}
            className="!p-3 !min-h-touch !min-w-touch hover:bg-primary/10 active:scale-95 transition-all disabled:opacity-40"
            aria-label="Next track"
            disabled={queue.length === 0}
          >
            <SkipForward className="w-5 h-5" />
          </Button>

          {queue.length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowQueue(true);
              }}
              className="relative p-3 min-h-touch min-w-touch rounded-lg hover:bg-primary/10 active:scale-95 transition-all touch-manipulation no-tap-highlight"
              aria-label="View queue"
            >
              <ListMusic className="w-5 h-5" />
              <span className="absolute top-1 right-1 bg-primary text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {queue.length}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Queue modal */}
      <Queue isOpen={showQueue} onClose={() => setShowQueue(false)} />
    </div>
  );
};

import { useState, useRef } from 'react';
import { usePlayer } from '@/contexts/PlayerContext';
import { Button, Modal } from '@components/common';
import { formatDuration, getThumbnailUrl } from '@/utils';
import type { Video } from '@/types';
import { Trash2, Play, X, ChevronDown, Save, ListMusic, GripVertical } from 'lucide-react';

interface QueueItemProps {
  video: Video;
  index: number;
  isCurrentTrack: boolean;
  onPlay: () => void;
  onRemove: () => void;
  onDragStart: (e: React.DragEvent, index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDrop: (e: React.DragEvent, index: number) => void;
  onSwipeDelete: () => void;
}

const QueueItem = ({
  video,
  index,
  isCurrentTrack,
  onPlay,
  onRemove,
  onDragStart,
  onDragOver,
  onDrop,
  onSwipeDelete
}: QueueItemProps) => {
  const [startX, setStartX] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - startX;
    setOffsetX(diff);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (Math.abs(offsetX) > 100) {
      // Swipe threshold reached
      onSwipeDelete();
    } else {
      // Reset position
      setOffsetX(0);
    }
  };

  return (
    <div
      ref={itemRef}
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={`relative transition-transform ${isCurrentTrack ? 'bg-primary/10' : ''}`}
      style={{ transform: `translateX(${offsetX}px)` }}
    >
      {/* Swipe delete indicator */}
      {Math.abs(offsetX) > 50 && (
        <div className="absolute inset-y-0 right-0 flex items-center justify-end pr-4 bg-red-500 text-white">
          <Trash2 className="w-5 h-5" />
        </div>
      )}

      <div className="flex items-center gap-3 p-3 border-b border-background-light-tertiary dark:border-background-dark-tertiary cursor-move touch-manipulation">
        {/* Drag handle */}
        <div className="text-text-light-secondary dark:text-text-dark-secondary flex-shrink-0">
          <GripVertical className="w-5 h-5" />
        </div>

        {/* Thumbnail */}
        <div
          className="relative w-16 h-16 rounded-lg overflow-hidden bg-background-dark-tertiary flex-shrink-0 cursor-pointer active:scale-95 transition-transform"
          onClick={onPlay}
        >
          <img
            src={getThumbnailUrl(video.thumbnails) || video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover"
          />
          {isCurrentTrack && (
            <div className="absolute inset-0 bg-primary/30 flex items-center justify-center">
              <Play className="w-6 h-6 text-white" fill="currentColor" />
            </div>
          )}
        </div>

        {/* Track info */}
        <div className="flex-1 min-w-0 cursor-pointer" onClick={onPlay}>
          <h4 className={`font-semibold text-sm truncate ${isCurrentTrack ? 'text-primary' : 'text-text-light dark:text-text-dark'}`}>
            {video.title}
          </h4>
          <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary truncate">
            {video.channelTitle}
          </p>
          <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
            {formatDuration(video.duration)}
          </p>
        </div>

        {/* Remove button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="!p-3 !min-h-touch !min-w-touch hover:bg-red-500/10 hover:text-red-500 active:scale-95 transition-all flex-shrink-0"
          aria-label="Remove from queue"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
};

interface QueueProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Queue = ({ isOpen, onClose }: QueueProps) => {
  const { queue, currentIndex, controls } = usePlayer();
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [showSavePlaylist, setShowSavePlaylist] = useState(false);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, _index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    controls.reorderQueue(draggedIndex, dropIndex);
    setDraggedIndex(null);
  };

  const getTotalDuration = (): string => {
    const totalSeconds = queue.reduce((sum, video) => sum + (video.durationSeconds || 0), 0);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const handleSaveAsPlaylist = () => {
    // TODO: Implement save as playlist functionality
    setShowSavePlaylist(true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background-light dark:bg-background-dark">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-background-light-tertiary dark:border-background-dark-tertiary">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="!p-3 !min-h-touch !min-w-touch hover:bg-primary/10 active:scale-95 transition-all"
        >
          <ChevronDown className="w-6 h-6" />
        </Button>
        <h2 className="text-lg font-bold">Queue</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSaveAsPlaylist}
          className="!p-3 !min-h-touch !min-w-touch hover:bg-primary/10 active:scale-95 transition-all"
        >
          <Save className="w-5 h-5" />
        </Button>
      </div>

      {/* Queue stats */}
      <div className="p-4 bg-background-light-secondary dark:bg-background-dark-secondary">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary">
              {queue.length} {queue.length === 1 ? 'song' : 'songs'}
            </p>
            <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary">
              Total: {getTotalDuration()}
            </p>
          </div>
          {queue.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={controls.clearQueue}
              className="text-primary"
            >
              Clear All
            </Button>
          )}
        </div>
      </div>

      {/* Queue list */}
      <div className="flex-1 overflow-y-auto pb-20">
        {queue.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center px-6">
            <ListMusic className="w-20 h-20 text-text-light-tertiary dark:text-text-dark-tertiary mb-4" strokeWidth={1.5} />
            <h3 className="text-xl font-semibold mb-2">Queue is empty</h3>
            <p className="text-text-light-secondary dark:text-text-dark-secondary">
              Add songs to your queue to see them here
            </p>
          </div>
        ) : (
          <div className="divide-y divide-background-light-tertiary dark:divide-background-dark-tertiary">
            {queue.map((video, idx) => (
              <QueueItem
                key={`${video.id}-${idx}`}
                video={video}
                index={idx}
                isCurrentTrack={idx === currentIndex}
                onPlay={() => controls.playFromQueue(idx)}
                onRemove={() => controls.removeFromQueue(idx)}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onSwipeDelete={() => controls.removeFromQueue(idx)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Save as Playlist Modal */}
      <Modal
        isOpen={showSavePlaylist}
        onClose={() => setShowSavePlaylist(false)}
        title="Save Queue as Playlist"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Playlist Name</label>
            <input
              type="text"
              placeholder="My Awesome Playlist"
              className="w-full bg-background-light-secondary dark:bg-background-dark-secondary text-text-light dark:text-text-dark border-2 border-transparent focus:border-primary rounded-lg px-4 py-2 outline-none"
            />
          </div>
          <div className="flex space-x-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowSavePlaylist(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => {
                // TODO: Implement save functionality
                setShowSavePlaylist(false);
              }}
            >
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

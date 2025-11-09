import { useEffect } from 'react';
import type { Video } from '@/types';
import { getThumbnailUrl } from '@/utils';

interface MediaSessionHandlers {
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (time: number) => void;
}

interface UseMediaSessionOptions {
  currentTrack: Video | null;
  isPlaying: boolean;
  duration: number;
  currentTime: number;
  handlers: MediaSessionHandlers;
}

export const useMediaSession = ({
  currentTrack,
  isPlaying,
  duration,
  currentTime,
  handlers
}: UseMediaSessionOptions) => {
  useEffect(() => {
    if (!('mediaSession' in navigator)) {
      console.warn('Media Session API not supported');
      return;
    }

    if (!currentTrack) {
      // Clear media session if no track
      navigator.mediaSession.metadata = null;
      return;
    }

    // Set metadata
    const thumbnailUrl = getThumbnailUrl(currentTrack.thumbnails) || currentTrack.thumbnail;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentTrack.title,
      artist: currentTrack.channelTitle,
      album: 'YouTube Music',
      artwork: [
        { src: thumbnailUrl, sizes: '96x96', type: 'image/jpeg' },
        { src: thumbnailUrl, sizes: '128x128', type: 'image/jpeg' },
        { src: thumbnailUrl, sizes: '192x192', type: 'image/jpeg' },
        { src: thumbnailUrl, sizes: '256x256', type: 'image/jpeg' },
        { src: thumbnailUrl, sizes: '384x384', type: 'image/jpeg' },
        { src: thumbnailUrl, sizes: '512x512', type: 'image/jpeg' }
      ]
    });

    // Set playback state
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

    // Set position state (if supported)
    if ('setPositionState' in navigator.mediaSession) {
      try {
        navigator.mediaSession.setPositionState({
          duration: duration || 0,
          playbackRate: 1,
          position: currentTime || 0
        });
      } catch (error) {
        console.error('Failed to set position state:', error);
      }
    }
  }, [currentTrack, isPlaying, duration, currentTime]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    // Set action handlers
    const actionHandlers: Array<[MediaSessionAction, MediaSessionActionHandler]> = [
      ['play', () => handlers.onPlay()],
      ['pause', () => handlers.onPause()],
      ['nexttrack', () => handlers.onNext()],
      ['previoustrack', () => handlers.onPrevious()],
      [
        'seekto',
        (details) => {
          if (details.seekTime !== undefined) {
            handlers.onSeek(details.seekTime);
          }
        }
      ],
      [
        'seekbackward',
        (details) => {
          const seekOffset = details.seekOffset || 10;
          handlers.onSeek(Math.max(0, currentTime - seekOffset));
        }
      ],
      [
        'seekforward',
        (details) => {
          const seekOffset = details.seekOffset || 10;
          handlers.onSeek(Math.min(duration, currentTime + seekOffset));
        }
      ]
    ];

    // Register handlers
    for (const [action, handler] of actionHandlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch (error) {
        console.warn(`The media session action "${action}" is not supported.`);
      }
    }

    // Cleanup
    return () => {
      for (const [action] of actionHandlers) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch (error) {
          // Ignore cleanup errors
        }
      }
    };
  }, [handlers, currentTime, duration]);
};

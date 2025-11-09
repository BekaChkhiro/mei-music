import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import type { PlayerState, PlayerControls, Video } from '@/types';
import { youtubePlayerService } from '@services/player';
import { useToast } from '@components/common';
import { useMediaSession } from '@/hooks/useMediaSession';

interface PlayerContextType extends PlayerState {
  controls: PlayerControls;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

const STORAGE_KEY = 'player_queue';
const VOLUME_STORAGE_KEY = 'player_volume';

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const { showToast } = useToast();
  const playerInitialized = useRef(false);
  const updateInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const [state, setState] = useState<PlayerState>({
    currentTrack: null,
    isPlaying: false,
    isLoading: false,
    isBuffering: false,
    volume: Number(localStorage.getItem(VOLUME_STORAGE_KEY)) || 75,
    isMuted: false,
    currentTime: 0,
    duration: 0,
    bufferedTime: 0,
    playbackRate: 1,
    playbackQuality: 'default',
    queue: JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'),
    history: [],
    currentIndex: -1,
    repeatMode: 'none',
    shuffleEnabled: false,
    isExpanded: false,
    error: null
  });

  // Save queue to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.queue));
  }, [state.queue]);

  // Save volume to localStorage
  useEffect(() => {
    localStorage.setItem(VOLUME_STORAGE_KEY, String(state.volume));
  }, [state.volume]);

  // Initialize YouTube player
  useEffect(() => {
    if (!playerInitialized.current && typeof window !== 'undefined') {
      playerInitialized.current = true;

      // Setup event listeners
      youtubePlayerService.on('stateChange', handleStateChange);
      youtubePlayerService.on('error', handleError);
      youtubePlayerService.on('qualityChange', handleQualityChange);
    }

    return () => {
      if (updateInterval.current) {
        clearInterval(updateInterval.current);
      }
    };
  }, []);

  const handleStateChange = useCallback(
    (event: any) => {
      const stateString = youtubePlayerService.mapStateToString(event.data);

      setState((prev) => ({
        ...prev,
        isPlaying: stateString === 'playing',
        isBuffering: stateString === 'buffering',
        isLoading: false
      }));

      if (stateString === 'playing') {
        // Start time updates
        if (updateInterval.current) clearInterval(updateInterval.current);
        updateInterval.current = setInterval(() => {
          if (youtubePlayerService.isReady()) {
            setState((prev) => ({
              ...prev,
              currentTime: youtubePlayerService.getCurrentTime(),
              duration: youtubePlayerService.getDuration(),
              bufferedTime:
                youtubePlayerService.getDuration() *
                youtubePlayerService.getVideoLoadedFraction()
            }));
          }
        }, 1000);
      } else if (stateString === 'ended') {
        // Auto-play next track
        if (updateInterval.current) clearInterval(updateInterval.current);
        controls.nextTrack();
      } else {
        if (updateInterval.current) clearInterval(updateInterval.current);
      }
    },
    []
  );

  const handleError = useCallback((event: any) => {
    console.error('Player error:', event);
    const errorMessages: { [key: number]: string } = {
      2: 'Invalid video ID',
      5: 'HTML5 player error',
      100: 'Video not found or private',
      101: 'Video not allowed to be played in embedded players',
      150: 'Video not allowed to be played in embedded players'
    };

    const message = errorMessages[event.data] || 'Playback error occurred';

    setState((prev) => ({
      ...prev,
      error: message,
      isLoading: false,
      isPlaying: false
    }));

    showToast({ message, type: 'error' });
  }, []);

  const handleQualityChange = useCallback((_event: any) => {
    if (youtubePlayerService.isReady()) {
      setState((prev) => ({
        ...prev,
        playbackQuality: youtubePlayerService.getPlaybackQuality()
      }));
    }
  }, []);

  const play = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      await youtubePlayerService.play();
    } catch (error) {
      setState((prev) => ({ ...prev, isLoading: false }));
      showToast({ message: 'Failed to play video', type: 'error' });
    }
  }, []);

  const pause = useCallback(() => {
    youtubePlayerService.pause();
  }, []);

  const stop = useCallback(() => {
    youtubePlayerService.stop();
    setState((prev) => ({
      ...prev,
      isPlaying: false,
      currentTime: 0
    }));
  }, []);

  const seekTo = useCallback((seconds: number) => {
    youtubePlayerService.seekTo(seconds);
    setState((prev) => ({ ...prev, currentTime: seconds }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    const newVolume = Math.max(0, Math.min(100, volume));
    youtubePlayerService.setVolume(newVolume);
    setState((prev) => ({ ...prev, volume: newVolume, isMuted: false }));
  }, []);

  const toggleMute = useCallback(() => {
    if (state.isMuted) {
      youtubePlayerService.unMute();
    } else {
      youtubePlayerService.mute();
    }
    setState((prev) => ({ ...prev, isMuted: !prev.isMuted }));
  }, [state.isMuted]);

  const setPlaybackRate = useCallback((rate: number) => {
    youtubePlayerService.setPlaybackRate(rate);
    setState((prev) => ({ ...prev, playbackRate: rate }));
  }, []);

  const setRepeatMode = useCallback((mode: 'none' | 'one' | 'all') => {
    setState((prev) => ({ ...prev, repeatMode: mode }));
  }, []);

  const toggleShuffle = useCallback(() => {
    setState((prev) => ({ ...prev, shuffleEnabled: !prev.shuffleEnabled }));
  }, []);

  const playTrack = useCallback(
    async (video: Video) => {
      try {
        setState((prev) => ({
          ...prev,
          currentTrack: video,
          isLoading: true,
          error: null,
          currentTime: 0,
          duration: video.durationSeconds || 0
        }));

        // Initialize or load video
        if (!youtubePlayerService.isReady()) {
          // First time initialization
          await youtubePlayerService.initialize('youtube-player', {
            videoId: video.id,
            onReady: () => {
              youtubePlayerService.setVolume(state.volume);
              if (state.isMuted) youtubePlayerService.mute();
            },
            onStateChange: handleStateChange,
            onError: handleError,
            onPlaybackQualityChange: handleQualityChange
          });
        } else {
          // Player exists, try to load new video
          try {
            await youtubePlayerService.loadVideoById(video.id);
          } catch (loadError) {
            // If loadVideoById fails, reinitialize the player
            console.log('Reinitializing player due to loadVideoById error');
            await youtubePlayerService.initialize('youtube-player', {
              videoId: video.id,
              onReady: () => {
                youtubePlayerService.setVolume(state.volume);
                if (state.isMuted) youtubePlayerService.mute();
              },
              onStateChange: handleStateChange,
              onError: handleError,
              onPlaybackQualityChange: handleQualityChange
            });
          }
        }

        // Add to history
        setState((prev) => ({
          ...prev,
          history: [video, ...prev.history.filter((v) => v.id !== video.id).slice(0, 49)]
        }));
      } catch (error) {
        console.error('Failed to play track:', error);
        setState((prev) => ({ ...prev, isLoading: false }));
        showToast({ message: 'Failed to load video', type: 'error' });
      }
    },
    [state.volume, state.isMuted, handleStateChange, handleError, handleQualityChange, showToast]
  );

  const nextTrack = useCallback(() => {
    if (state.repeatMode === 'one' && state.currentTrack) {
      // Replay current track
      seekTo(0);
      play();
      return;
    }

    let nextIndex: number;

    if (state.shuffleEnabled) {
      // Random track from queue
      const availableIndices = state.queue
        .map((_, i) => i)
        .filter((i) => i !== state.currentIndex);
      nextIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];
    } else {
      nextIndex = state.currentIndex + 1;
    }

    if (nextIndex >= state.queue.length) {
      if (state.repeatMode === 'all') {
        nextIndex = 0;
      } else {
        // End of queue
        stop();
        return;
      }
    }

    const nextTrack = state.queue[nextIndex];
    if (nextTrack) {
      setState((prev) => ({ ...prev, currentIndex: nextIndex }));
      playTrack(nextTrack);
    }
  }, [state.currentTrack, state.currentIndex, state.queue, state.repeatMode, state.shuffleEnabled]);

  const previousTrack = useCallback(() => {
    // If more than 3 seconds into the track, restart it
    if (state.currentTime > 3) {
      seekTo(0);
      return;
    }

    const prevIndex = state.currentIndex - 1;

    if (prevIndex < 0) {
      if (state.repeatMode === 'all') {
        const lastIndex = state.queue.length - 1;
        const prevTrack = state.queue[lastIndex];
        if (prevTrack) {
          setState((prev) => ({ ...prev, currentIndex: lastIndex }));
          playTrack(prevTrack);
        }
      } else {
        seekTo(0);
      }
      return;
    }

    const prevTrack = state.queue[prevIndex];
    if (prevTrack) {
      setState((prev) => ({ ...prev, currentIndex: prevIndex }));
      playTrack(prevTrack);
    }
  }, [state.currentTime, state.currentIndex, state.queue, state.repeatMode]);

  const addToQueue = useCallback((video: Video) => {
    setState((prev) => ({
      ...prev,
      queue: [...prev.queue, video]
    }));
    showToast({ message: `Added "${video.title}" to queue`, type: 'success' });
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setState((prev) => {
      const newQueue = prev.queue.filter((_, i) => i !== index);
      let newIndex = prev.currentIndex;

      if (index < prev.currentIndex) {
        newIndex--;
      } else if (index === prev.currentIndex) {
        // Currently playing track was removed
        newIndex = -1;
      }

      return {
        ...prev,
        queue: newQueue,
        currentIndex: newIndex
      };
    });
  }, []);

  const reorderQueue = useCallback((fromIndex: number, toIndex: number) => {
    setState((prev) => {
      const newQueue = [...prev.queue];
      const [removed] = newQueue.splice(fromIndex, 1);
      newQueue.splice(toIndex, 0, removed);

      let newCurrentIndex = prev.currentIndex;
      if (fromIndex === prev.currentIndex) {
        newCurrentIndex = toIndex;
      } else if (fromIndex < prev.currentIndex && toIndex >= prev.currentIndex) {
        newCurrentIndex--;
      } else if (fromIndex > prev.currentIndex && toIndex <= prev.currentIndex) {
        newCurrentIndex++;
      }

      return {
        ...prev,
        queue: newQueue,
        currentIndex: newCurrentIndex
      };
    });
  }, []);

  const clearQueue = useCallback(() => {
    setState((prev) => ({
      ...prev,
      queue: [],
      currentIndex: -1
    }));
    showToast({ message: 'Queue cleared', type: 'info' });
  }, []);

  const playFromQueue = useCallback(
    (index: number) => {
      const track = state.queue[index];
      if (track) {
        setState((prev) => ({ ...prev, currentIndex: index }));
        playTrack(track);
      }
    },
    [state.queue, playTrack]
  );

  const toggleExpanded = useCallback(() => {
    setState((prev) => ({ ...prev, isExpanded: !prev.isExpanded }));
  }, []);

  const controls: PlayerControls = {
    play,
    pause,
    stop,
    seekTo,
    setVolume,
    toggleMute,
    nextTrack,
    previousTrack,
    setPlaybackRate,
    setRepeatMode,
    toggleShuffle,
    addToQueue,
    removeFromQueue,
    reorderQueue,
    clearQueue,
    playTrack,
    playFromQueue,
    toggleExpanded
  };

  // Media Session API integration
  useMediaSession({
    currentTrack: state.currentTrack,
    isPlaying: state.isPlaying,
    duration: state.duration,
    currentTime: state.currentTime,
    handlers: {
      onPlay: play,
      onPause: pause,
      onNext: nextTrack,
      onPrevious: previousTrack,
      onSeek: seekTo
    }
  });

  const value: PlayerContextType = {
    ...state,
    controls
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};

export const usePlayer = (): PlayerContextType => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within PlayerProvider');
  }
  return context;
};

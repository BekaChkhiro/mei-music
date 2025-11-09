import { useState, useEffect, useCallback } from 'react';
import { databaseService } from '@/services/database';
import type { LibraryTrack } from '@/services/database';
import type { Video } from '@/types';
import { useToast } from '@components/common';

export const useLibrary = () => {
  const [tracks, setTracks] = useState<LibraryTrack[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const loadTracks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getAllLibraryTracks();
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load library';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const addTrack = useCallback(async (video: Video) => {
    setIsLoading(true);
    setError(null);
    try {
      await databaseService.addTrackToLibrary(video);
      await loadTracks();
      showToast({ message: 'Added to library', type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add track';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [loadTracks, showToast]);

  const removeTrack = useCallback(async (videoId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await databaseService.removeTrackFromLibrary(videoId);
      await loadTracks();
      showToast({ message: 'Removed from library', type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove track';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [loadTracks, showToast]);

  const toggleFavorite = useCallback(async (videoId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const isFavorite = await databaseService.toggleFavorite(videoId);
      await loadTracks();
      showToast({
        message: isFavorite ? 'Added to favorites' : 'Removed from favorites',
        type: 'success'
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to toggle favorite';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [loadTracks, showToast]);

  const incrementPlayCount = useCallback(async (videoId: string) => {
    try {
      await databaseService.incrementPlayCount(videoId);
      await loadTracks();
    } catch (err) {
      console.error('Failed to increment play count:', err);
    }
  }, [loadTracks]);

  const getRecentlyPlayed = useCallback(async (limit: number = 50) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getRecentlyPlayed(limit);
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load recently played';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const getMostPlayed = useCallback(async (limit: number = 100) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getMostPlayed(limit);
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load most played';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const getRecentlyAdded = useCallback(async (limit: number = 50) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getRecentlyAdded(limit);
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load recently added';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const getFavorites = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getFavorites();
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load favorites';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const getNeverPlayed = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getNeverPlayed();
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load never played';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadTracks();
  }, [loadTracks]);

  return {
    tracks,
    isLoading,
    error,
    loadTracks,
    addTrack,
    removeTrack,
    toggleFavorite,
    incrementPlayCount,
    getRecentlyPlayed,
    getMostPlayed,
    getRecentlyAdded,
    getFavorites,
    getNeverPlayed
  };
};

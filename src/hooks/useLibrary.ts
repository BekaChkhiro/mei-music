import { useState, useEffect, useCallback } from 'react';
import { databaseService } from '@/services/database';
import type { LibraryTrack } from '@/services/database';
import type { Video } from '@/types';

export const useLibrary = () => {
  const [tracks, setTracks] = useState<LibraryTrack[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTracks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getAllLibraryTracks();
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load library';
      setError(message);
      console.error('Load library error:', message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addTrack = useCallback(async (video: Video) => {
    setIsLoading(true);
    setError(null);
    try {
      await databaseService.addTrackToLibrary(video);
      await loadTracks();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add track';
      setError(message);
      console.error('Add track error:', message);
    } finally {
      setIsLoading(false);
    }
  }, [loadTracks]);

  const removeTrack = useCallback(async (videoId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await databaseService.removeTrackFromLibrary(videoId);
      await loadTracks();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove track';
      setError(message);
      console.error('Remove track error:', message);
    } finally {
      setIsLoading(false);
    }
  }, [loadTracks]);

  const toggleFavorite = useCallback(async (videoId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const isFavorite = await databaseService.toggleFavorite(videoId);
      await loadTracks();
      console.log(isFavorite ? 'Added to favorites' : 'Removed from favorites');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to toggle favorite';
      setError(message);
      console.error('Toggle favorite error:', message);
    } finally {
      setIsLoading(false);
    }
  }, [loadTracks]);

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
      console.error('Load recently played error:', message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getMostPlayed = useCallback(async (limit: number = 100) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getMostPlayed(limit);
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load most played';
      setError(message);
      console.error('Load most played error:', message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getRecentlyAdded = useCallback(async (limit: number = 50) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getRecentlyAdded(limit);
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load recently added';
      setError(message);
      console.error('Load recently added error:', message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getFavorites = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getFavorites();
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load favorites';
      setError(message);
      console.error('Load favorites error:', message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getNeverPlayed = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getNeverPlayed();
      setTracks(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load never played';
      setError(message);
      console.error('Load never played error:', message);
    } finally {
      setIsLoading(false);
    }
  }, []);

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

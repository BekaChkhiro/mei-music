import { useState, useEffect, useCallback } from 'react';
import { databaseService } from '@/services/database';
import type { Playlist } from '@/services/database';
import type { Video } from '@/types';
import { useToast } from '@components/common';

export const usePlaylist = (playlistId?: string) => {
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const loadPlaylist = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getPlaylist(id);
      setPlaylist(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load playlist';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const loadAllPlaylists = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await databaseService.getAllPlaylists();
      setPlaylists(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load playlists';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const createPlaylist = useCallback(async (
    name: string,
    description: string = '',
    thumbnail: string = ''
  ): Promise<Playlist | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const newPlaylist = await databaseService.createPlaylist({
        name,
        description,
        thumbnail,
        tracks: [],
        isPublic: false,
        trackCount: 0,
        totalDuration: 0
      });
      await loadAllPlaylists();
      showToast({ message: `Created playlist "${name}"`, type: 'success' });
      return newPlaylist;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create playlist';
      setError(message);
      showToast({ message, type: 'error' });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [loadAllPlaylists, showToast]);

  const updatePlaylist = useCallback(async (id: string, updates: Partial<Playlist>) => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await databaseService.updatePlaylist(id, updates);
      setPlaylist(updated);
      await loadAllPlaylists();
      showToast({ message: 'Playlist updated', type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update playlist';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [loadAllPlaylists, showToast]);

  const deletePlaylist = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await databaseService.deletePlaylist(id);
      await loadAllPlaylists();
      showToast({ message: 'Playlist deleted', type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete playlist';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [loadAllPlaylists, showToast]);

  const addTracks = useCallback(async (id: string, tracks: Video[]) => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await databaseService.addTracksToPlaylist(id, tracks);
      setPlaylist(updated);
      await loadAllPlaylists();
      showToast({
        message: `Added ${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}`,
        type: 'success'
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add tracks';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [loadAllPlaylists, showToast]);

  const removeTrack = useCallback(async (id: string, position: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await databaseService.removeTrackFromPlaylist(id, position);
      setPlaylist(updated);
      await loadAllPlaylists();
      showToast({ message: 'Track removed', type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove track';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [loadAllPlaylists, showToast]);

  const reorderTracks = useCallback(async (id: string, fromIndex: number, toIndex: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await databaseService.reorderPlaylistTracks(id, fromIndex, toIndex);
      setPlaylist(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reorder tracks';
      setError(message);
      showToast({ message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const duplicatePlaylist = useCallback(async (id: string, newName?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const duplicated = await databaseService.duplicatePlaylist(id, newName);
      await loadAllPlaylists();
      showToast({ message: 'Playlist duplicated', type: 'success' });
      return duplicated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to duplicate playlist';
      setError(message);
      showToast({ message, type: 'error' });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [loadAllPlaylists, showToast]);

  useEffect(() => {
    if (playlistId) {
      loadPlaylist(playlistId);
    }
  }, [playlistId, loadPlaylist]);

  return {
    playlist,
    playlists,
    isLoading,
    error,
    loadPlaylist,
    loadAllPlaylists,
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
    addTracks,
    removeTrack,
    reorderTracks,
    duplicatePlaylist
  };
};

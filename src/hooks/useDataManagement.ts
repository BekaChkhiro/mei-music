import { useCallback, useState } from 'react';
import { databaseService } from '@/services/database';
import { useToast } from '@components/common';

export const useDataManagement = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [storageInfo, setStorageInfo] = useState<{ used: number; quota: number } | null>(null);
  const { showToast } = useToast();

  const exportData = useCallback(async () => {
    setIsExporting(true);
    try {
      const data = await databaseService.exportData();
      const dataStr = JSON.stringify(data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `youtube-music-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast({ message: 'Data exported successfully', type: 'success' });

      // Update last backup time
      await databaseService.updatePreferences({ lastBackup: new Date() });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to export data';
      showToast({ message, type: 'error' });
    } finally {
      setIsExporting(false);
    }
  }, [showToast]);

  const importData = useCallback(async (file: File, mergeMode: 'replace' | 'merge' = 'merge') => {
    setIsImporting(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      // Validate data structure
      if (!data.playlists && !data.tracks && !data.sessions && !data.preferences) {
        throw new Error('Invalid backup file format');
      }

      if (mergeMode === 'replace') {
        // Clear existing data first
        await databaseService.clearAllData();
      }

      // Import data
      await databaseService.importData(data);

      showToast({
        message: `Data ${mergeMode === 'replace' ? 'restored' : 'imported'} successfully`,
        type: 'success'
      });

      // Reload page to refresh all data
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to import data';
      showToast({ message, type: 'error' });
    } finally {
      setIsImporting(false);
    }
  }, [showToast]);

  const clearAllData = useCallback(async () => {
    try {
      await databaseService.clearAllData();
      showToast({ message: 'All data cleared', type: 'success' });

      // Reload page
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to clear data';
      showToast({ message, type: 'error' });
    }
  }, [showToast]);

  const getStorageInfo = useCallback(async () => {
    try {
      const info = await databaseService.getStorageSize();
      setStorageInfo(info);
      return info;
    } catch (err) {
      console.error('Failed to get storage info:', err);
      return null;
    }
  }, []);

  const exportPlaylistAsJSON = useCallback(async (playlistId: string) => {
    try {
      const playlist = await databaseService.getPlaylist(playlistId);
      if (!playlist) {
        throw new Error('Playlist not found');
      }

      const dataStr = JSON.stringify(playlist, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `${playlist.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast({ message: 'Playlist exported', type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to export playlist';
      showToast({ message, type: 'error' });
    }
  }, [showToast]);

  const exportPlaylistAsCSV = useCallback(async (playlistId: string) => {
    try {
      const playlist = await databaseService.getPlaylist(playlistId);
      if (!playlist) {
        throw new Error('Playlist not found');
      }

      // Create CSV
      const headers = ['Title', 'Artist', 'Duration', 'Video ID', 'Added At'];
      const rows = playlist.tracks.map(track => [
        `"${track.title.replace(/"/g, '""')}"`,
        `"${track.channelTitle.replace(/"/g, '""')}"`,
        track.duration,
        track.id,
        new Date(track.addedAt).toISOString()
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      const dataBlob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(dataBlob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `${playlist.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast({ message: 'Playlist exported as CSV', type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to export playlist';
      showToast({ message, type: 'error' });
    }
  }, [showToast]);

  const formatBytes = useCallback((bytes: number): string => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }, []);

  return {
    isExporting,
    isImporting,
    storageInfo,
    exportData,
    importData,
    clearAllData,
    getStorageInfo,
    exportPlaylistAsJSON,
    exportPlaylistAsCSV,
    formatBytes
  };
};

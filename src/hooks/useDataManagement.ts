import { useCallback, useState } from 'react';
import { databaseService } from '@/services/database';

export const useDataManagement = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [storageInfo, setStorageInfo] = useState<{ used: number; quota: number } | null>(null);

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

      // Update last backup time
      await databaseService.updatePreferences({ lastBackup: new Date() });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to export data';
      console.error('Export error:', message);
    } finally {
      setIsExporting(false);
    }
  }, []);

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

      // Reload page to refresh all data
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to import data';
      console.error('Import error:', message);
    } finally {
      setIsImporting(false);
    }
  }, []);

  const clearAllData = useCallback(async () => {
    try {
      await databaseService.clearAllData();

      // Reload page
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to clear data';
      console.error('Clear data error:', message);
    }
  }, []);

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
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to export playlist';
      console.error('Export playlist error:', message);
    }
  }, []);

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
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to export playlist';
      console.error('Export playlist as CSV error:', message);
    }
  }, []);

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

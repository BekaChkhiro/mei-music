import { useState, useEffect, useCallback } from 'react';
import { databaseService } from '@/services/database';
import type { LibraryTrack } from '@/services/database';

export interface Statistics {
  totalListeningTime: number;
  songsPlayedCount: number;
  averageSessionDuration: number;
  mostActiveHour: number;
  topTracks: Array<LibraryTrack & { totalTime: number }>;
  topArtists: Array<{ name: string; playCount: number; totalTime: number }>;
  listeningByDay: Array<{ date: string; duration: number; playCount: number }>;
  listeningByHour: number[];
}

export const useStatistics = () => {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateStatistics = useCallback(async (startDate?: Date, endDate?: Date) => {
    setIsLoading(true);
    setError(null);
    try {
      const [sessions, tracks] = await Promise.all([
        startDate && endDate
          ? databaseService.getSessionsInRange(startDate, endDate)
          : databaseService.getAllSessions(),
        databaseService.getAllLibraryTracks()
      ]);

      // Total listening time
      const totalListeningTime = sessions.reduce((sum, s) => sum + s.duration, 0);

      // Songs played count
      const songsPlayedCount = sessions.length;

      // Average session duration
      const averageSessionDuration = songsPlayedCount > 0
        ? totalListeningTime / songsPlayedCount
        : 0;

      // Listening by hour
      const listeningByHour = new Array(24).fill(0);
      sessions.forEach(s => {
        const hour = new Date(s.startTime).getHours();
        listeningByHour[hour] += s.duration;
      });

      // Most active hour
      const mostActiveHour = listeningByHour.indexOf(Math.max(...listeningByHour));

      // Track play times
      const trackPlayTimes = new Map<string, number>();
      sessions.forEach(s => {
        const current = trackPlayTimes.get(s.trackId) || 0;
        trackPlayTimes.set(s.trackId, current + s.duration);
      });

      // Top tracks
      const topTracks = tracks
        .map(track => ({
          ...track,
          totalTime: trackPlayTimes.get(track.videoId) || 0
        }))
        .filter(t => t.totalTime > 0)
        .sort((a, b) => b.totalTime - a.totalTime)
        .slice(0, 20);

      // Top artists
      const artistStats = new Map<string, { playCount: number; totalTime: number }>();
      tracks.forEach(track => {
        const artist = track.artist || track.channelTitle;
        const stats = artistStats.get(artist) || { playCount: 0, totalTime: 0 };
        stats.playCount += track.playCount;
        stats.totalTime += trackPlayTimes.get(track.videoId) || 0;
        artistStats.set(artist, stats);
      });

      const topArtists = Array.from(artistStats.entries())
        .map(([name, stats]) => ({ name, ...stats }))
        .sort((a, b) => b.playCount - a.playCount)
        .slice(0, 10);

      // Listening by day
      const dayStats = new Map<string, { duration: number; playCount: number }>();
      sessions.forEach(s => {
        const dateStr = new Date(s.startTime).toISOString().split('T')[0];
        const stats = dayStats.get(dateStr) || { duration: 0, playCount: 0 };
        stats.duration += s.duration;
        stats.playCount++;
        dayStats.set(dateStr, stats);
      });

      const listeningByDay = Array.from(dayStats.entries())
        .map(([date, stats]) => ({ date, ...stats }))
        .sort((a, b) => a.date.localeCompare(b.date));

      setStatistics({
        totalListeningTime,
        songsPlayedCount,
        averageSessionDuration,
        mostActiveHour,
        topTracks,
        topArtists,
        listeningByDay,
        listeningByHour
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to calculate statistics';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const recordSession = useCallback(async (
    trackId: string,
    startTime: Date,
    endTime: Date,
    completionRate: number
  ) => {
    try {
      const duration = (endTime.getTime() - startTime.getTime()) / 1000;
      await databaseService.recordSession({
        trackId,
        startTime,
        endTime,
        duration,
        completionRate
      });
    } catch (err) {
      console.error('Failed to record session:', err);
    }
  }, []);

  const formatDuration = useCallback((seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }, []);

  useEffect(() => {
    calculateStatistics();
  }, [calculateStatistics]);

  return {
    statistics,
    isLoading,
    error,
    calculateStatistics,
    recordSession,
    formatDuration
  };
};

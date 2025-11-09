import type { Video } from '@/types';

const DB_NAME = 'YouTubeMusicDB';
const DB_VERSION = 1;

export interface PlaylistTrack extends Video {
  addedAt: Date;
  addedBy?: string;
  position: number;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  tracks: PlaylistTrack[];
  createdAt: Date;
  updatedAt: Date;
  isPublic: boolean;
  trackCount: number;
  totalDuration: number;
  color?: string;
}

export interface LibraryTrack {
  videoId: string;
  title: string;
  artist: string;
  channelTitle: string;
  thumbnail: string;
  thumbnails?: Video['thumbnails'];
  duration: string;
  durationSeconds: number;
  addedAt: Date;
  playCount: number;
  lastPlayed: Date | null;
  isFavorite: boolean;
  tags: string[];
}

export interface ListeningSession {
  id: string;
  trackId: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  completionRate: number;
}

export interface UserPreferences {
  id: string;
  theme: 'dark' | 'light' | 'system';
  quality: 'auto' | 'high' | 'medium' | 'low';
  autoplay: boolean;
  notifications: boolean;
  incognitoMode: boolean;
  lastBackup: Date | null;
  autoBackup: boolean;
}

export interface ShareLink {
  id: string;
  playlistId: string;
  code: string;
  createdAt: Date;
  expiresAt: Date | null;
  accessCount: number;
}

class DatabaseService {
  private db: IDBDatabase | null = null;
  private dbReady: Promise<void>;

  constructor() {
    this.dbReady = this.initDB();
  }

  private initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Playlists store
        if (!db.objectStoreNames.contains('playlists')) {
          const playlistStore = db.createObjectStore('playlists', { keyPath: 'id' });
          playlistStore.createIndex('name', 'name', { unique: false });
          playlistStore.createIndex('createdAt', 'createdAt', { unique: false });
          playlistStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        // Library tracks store
        if (!db.objectStoreNames.contains('tracks')) {
          const trackStore = db.createObjectStore('tracks', { keyPath: 'videoId' });
          trackStore.createIndex('title', 'title', { unique: false });
          trackStore.createIndex('artist', 'artist', { unique: false });
          trackStore.createIndex('addedAt', 'addedAt', { unique: false });
          trackStore.createIndex('playCount', 'playCount', { unique: false });
          trackStore.createIndex('lastPlayed', 'lastPlayed', { unique: false });
          trackStore.createIndex('isFavorite', 'isFavorite', { unique: false });
        }

        // Listening sessions store
        if (!db.objectStoreNames.contains('sessions')) {
          const sessionStore = db.createObjectStore('sessions', { keyPath: 'id' });
          sessionStore.createIndex('trackId', 'trackId', { unique: false });
          sessionStore.createIndex('startTime', 'startTime', { unique: false });
        }

        // User preferences store
        if (!db.objectStoreNames.contains('preferences')) {
          db.createObjectStore('preferences', { keyPath: 'id' });
        }

        // Share links store
        if (!db.objectStoreNames.contains('shareLinks')) {
          const shareStore = db.createObjectStore('shareLinks', { keyPath: 'id' });
          shareStore.createIndex('playlistId', 'playlistId', { unique: false });
          shareStore.createIndex('code', 'code', { unique: true });
        }
      };
    });
  }

  private async getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): Promise<IDBObjectStore> {
    await this.dbReady;
    if (!this.db) throw new Error('Database not initialized');
    const transaction = this.db.transaction(storeName, mode);
    return transaction.objectStore(storeName);
  }

  // ===== PLAYLIST OPERATIONS =====

  async createPlaylist(playlist: Omit<Playlist, 'id' | 'createdAt' | 'updatedAt'>): Promise<Playlist> {
    const newPlaylist: Playlist = {
      ...playlist,
      id: `playlist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const store = await this.getStore('playlists', 'readwrite');
    await new Promise((resolve, reject) => {
      const request = store.add(newPlaylist);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return newPlaylist;
  }

  async getPlaylist(id: string): Promise<Playlist | null> {
    const store = await this.getStore('playlists');
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllPlaylists(): Promise<Playlist[]> {
    const store = await this.getStore('playlists');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async updatePlaylist(id: string, updates: Partial<Playlist>): Promise<Playlist> {
    const playlist = await this.getPlaylist(id);
    if (!playlist) throw new Error('Playlist not found');

    const updatedPlaylist: Playlist = {
      ...playlist,
      ...updates,
      updatedAt: new Date()
    };

    const store = await this.getStore('playlists', 'readwrite');
    await new Promise((resolve, reject) => {
      const request = store.put(updatedPlaylist);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return updatedPlaylist;
  }

  async deletePlaylist(id: string): Promise<void> {
    const store = await this.getStore('playlists', 'readwrite');
    await new Promise<void>((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async duplicatePlaylist(id: string, newName?: string): Promise<Playlist> {
    const original = await this.getPlaylist(id);
    if (!original) throw new Error('Playlist not found');

    return this.createPlaylist({
      name: newName || `${original.name} (Copy)`,
      description: original.description,
      thumbnail: original.thumbnail,
      tracks: original.tracks.map(t => ({ ...t })),
      isPublic: false,
      trackCount: original.trackCount,
      totalDuration: original.totalDuration,
      color: original.color
    });
  }

  async addTracksToPlaylist(playlistId: string, tracks: Video[]): Promise<Playlist> {
    const playlist = await this.getPlaylist(playlistId);
    if (!playlist) throw new Error('Playlist not found');

    const newTracks: PlaylistTrack[] = tracks.map((track, index) => ({
      ...track,
      addedAt: new Date(),
      position: playlist.tracks.length + index
    }));

    const totalDuration = playlist.totalDuration + newTracks.reduce((sum, t) => sum + (t.durationSeconds || 0), 0);

    return this.updatePlaylist(playlistId, {
      tracks: [...playlist.tracks, ...newTracks],
      trackCount: playlist.tracks.length + newTracks.length,
      totalDuration
    });
  }

  async removeTrackFromPlaylist(playlistId: string, position: number): Promise<Playlist> {
    const playlist = await this.getPlaylist(playlistId);
    if (!playlist) throw new Error('Playlist not found');

    const removedTrack = playlist.tracks[position];
    const newTracks = playlist.tracks
      .filter((_, i) => i !== position)
      .map((t, i) => ({ ...t, position: i }));

    const totalDuration = playlist.totalDuration - (removedTrack?.durationSeconds || 0);

    return this.updatePlaylist(playlistId, {
      tracks: newTracks,
      trackCount: newTracks.length,
      totalDuration
    });
  }

  async reorderPlaylistTracks(playlistId: string, fromIndex: number, toIndex: number): Promise<Playlist> {
    const playlist = await this.getPlaylist(playlistId);
    if (!playlist) throw new Error('Playlist not found');

    const tracks = [...playlist.tracks];
    const [removed] = tracks.splice(fromIndex, 1);
    tracks.splice(toIndex, 0, removed);

    const reorderedTracks = tracks.map((t, i) => ({ ...t, position: i }));

    return this.updatePlaylist(playlistId, { tracks: reorderedTracks });
  }

  // ===== LIBRARY TRACK OPERATIONS =====

  async addTrackToLibrary(video: Video): Promise<LibraryTrack> {
    const existing = await this.getLibraryTrack(video.id);

    if (existing) {
      return existing;
    }

    const track: LibraryTrack = {
      videoId: video.id,
      title: video.title,
      artist: video.channelTitle,
      channelTitle: video.channelTitle,
      thumbnail: video.thumbnail,
      thumbnails: video.thumbnails,
      duration: video.duration,
      durationSeconds: video.durationSeconds || 0,
      addedAt: new Date(),
      playCount: 0,
      lastPlayed: null,
      isFavorite: false,
      tags: []
    };

    const store = await this.getStore('tracks', 'readwrite');
    await new Promise((resolve, reject) => {
      const request = store.add(track);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return track;
  }

  async getLibraryTrack(videoId: string): Promise<LibraryTrack | null> {
    const store = await this.getStore('tracks');
    return new Promise((resolve, reject) => {
      const request = store.get(videoId);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllLibraryTracks(): Promise<LibraryTrack[]> {
    const store = await this.getStore('tracks');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async updateLibraryTrack(videoId: string, updates: Partial<LibraryTrack>): Promise<LibraryTrack> {
    const track = await this.getLibraryTrack(videoId);
    if (!track) throw new Error('Track not found in library');

    const updatedTrack: LibraryTrack = { ...track, ...updates };

    const store = await this.getStore('tracks', 'readwrite');
    await new Promise((resolve, reject) => {
      const request = store.put(updatedTrack);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return updatedTrack;
  }

  async removeTrackFromLibrary(videoId: string): Promise<void> {
    const store = await this.getStore('tracks', 'readwrite');
    await new Promise<void>((resolve, reject) => {
      const request = store.delete(videoId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async incrementPlayCount(videoId: string): Promise<void> {
    const track = await this.getLibraryTrack(videoId);
    if (track) {
      await this.updateLibraryTrack(videoId, {
        playCount: track.playCount + 1,
        lastPlayed: new Date()
      });
    }
  }

  async toggleFavorite(videoId: string): Promise<boolean> {
    const track = await this.getLibraryTrack(videoId);
    if (!track) throw new Error('Track not found');

    const newFavoriteStatus = !track.isFavorite;
    await this.updateLibraryTrack(videoId, { isFavorite: newFavoriteStatus });
    return newFavoriteStatus;
  }

  // ===== SMART PLAYLISTS =====

  async getRecentlyPlayed(limit: number = 50): Promise<LibraryTrack[]> {
    const tracks = await this.getAllLibraryTracks();
    return tracks
      .filter(t => t.lastPlayed !== null)
      .sort((a, b) => {
        const aTime = a.lastPlayed?.getTime() || 0;
        const bTime = b.lastPlayed?.getTime() || 0;
        return bTime - aTime;
      })
      .slice(0, limit);
  }

  async getMostPlayed(limit: number = 100): Promise<LibraryTrack[]> {
    const tracks = await this.getAllLibraryTracks();
    return tracks
      .filter(t => t.playCount > 0)
      .sort((a, b) => b.playCount - a.playCount)
      .slice(0, limit);
  }

  async getRecentlyAdded(limit: number = 50): Promise<LibraryTrack[]> {
    const tracks = await this.getAllLibraryTracks();
    return tracks
      .sort((a, b) => b.addedAt.getTime() - a.addedAt.getTime())
      .slice(0, limit);
  }

  async getFavorites(): Promise<LibraryTrack[]> {
    const tracks = await this.getAllLibraryTracks();
    return tracks.filter(t => t.isFavorite);
  }

  async getNeverPlayed(): Promise<LibraryTrack[]> {
    const tracks = await this.getAllLibraryTracks();
    return tracks.filter(t => t.playCount === 0);
  }

  // ===== LISTENING SESSIONS =====

  async recordSession(session: Omit<ListeningSession, 'id'>): Promise<ListeningSession> {
    const newSession: ListeningSession = {
      ...session,
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    const store = await this.getStore('sessions', 'readwrite');
    await new Promise((resolve, reject) => {
      const request = store.add(newSession);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return newSession;
  }

  async getSessionsByTrack(trackId: string): Promise<ListeningSession[]> {
    const store = await this.getStore('sessions');
    const index = store.index('trackId');

    return new Promise((resolve, reject) => {
      const request = index.getAll(trackId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllSessions(): Promise<ListeningSession[]> {
    const store = await this.getStore('sessions');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getSessionsInRange(startDate: Date, endDate: Date): Promise<ListeningSession[]> {
    const sessions = await this.getAllSessions();
    return sessions.filter(s =>
      s.startTime >= startDate && s.startTime <= endDate
    );
  }

  // ===== USER PREFERENCES =====

  async getPreferences(): Promise<UserPreferences> {
    const store = await this.getStore('preferences');
    const defaultPreferences: UserPreferences = {
      id: 'user_preferences',
      theme: 'system',
      quality: 'auto',
      autoplay: true,
      notifications: true,
      incognitoMode: false,
      lastBackup: null,
      autoBackup: false
    };

    return new Promise((resolve, reject) => {
      const request = store.get('user_preferences');
      request.onsuccess = () => resolve(request.result || defaultPreferences);
      request.onerror = () => reject(request.error);
    });
  }

  async updatePreferences(updates: Partial<UserPreferences>): Promise<UserPreferences> {
    const current = await this.getPreferences();
    const updated = { ...current, ...updates };

    const store = await this.getStore('preferences', 'readwrite');
    await new Promise((resolve, reject) => {
      const request = store.put(updated);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return updated;
  }

  // ===== SHARE LINKS =====

  async createShareLink(playlistId: string, expiresInDays?: number): Promise<ShareLink> {
    const code = Math.random().toString(36).substr(2, 10).toUpperCase();
    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : null;

    const shareLink: ShareLink = {
      id: `share_${Date.now()}`,
      playlistId,
      code,
      createdAt: new Date(),
      expiresAt,
      accessCount: 0
    };

    const store = await this.getStore('shareLinks', 'readwrite');
    await new Promise((resolve, reject) => {
      const request = store.add(shareLink);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return shareLink;
  }

  async getShareLinkByCode(code: string): Promise<ShareLink | null> {
    const store = await this.getStore('shareLinks');
    const index = store.index('code');

    return new Promise((resolve, reject) => {
      const request = index.get(code);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async incrementShareLinkAccess(id: string): Promise<void> {
    const store = await this.getStore('shareLinks', 'readwrite');

    const link = await new Promise<ShareLink>((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    if (link) {
      link.accessCount++;
      await new Promise((resolve, reject) => {
        const request = store.put(link);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
  }

  // ===== DATA MANAGEMENT =====

  async exportData(): Promise<{
    playlists: Playlist[];
    tracks: LibraryTrack[];
    sessions: ListeningSession[];
    preferences: UserPreferences;
  }> {
    const [playlists, tracks, sessions, preferences] = await Promise.all([
      this.getAllPlaylists(),
      this.getAllLibraryTracks(),
      this.getAllSessions(),
      this.getPreferences()
    ]);

    return { playlists, tracks, sessions, preferences };
  }

  async importData(data: {
    playlists?: Playlist[];
    tracks?: LibraryTrack[];
    sessions?: ListeningSession[];
    preferences?: UserPreferences;
  }): Promise<void> {
    if (data.playlists) {
      const store = await this.getStore('playlists', 'readwrite');
      for (const playlist of data.playlists) {
        await new Promise((resolve, reject) => {
          const request = store.put(playlist);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
      }
    }

    if (data.tracks) {
      const store = await this.getStore('tracks', 'readwrite');
      for (const track of data.tracks) {
        await new Promise((resolve, reject) => {
          const request = store.put(track);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
      }
    }

    if (data.sessions) {
      const store = await this.getStore('sessions', 'readwrite');
      for (const session of data.sessions) {
        await new Promise((resolve, reject) => {
          const request = store.put(session);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
      }
    }

    if (data.preferences) {
      await this.updatePreferences(data.preferences);
    }
  }

  async clearAllData(): Promise<void> {
    await this.dbReady;
    if (!this.db) throw new Error('Database not initialized');

    const stores = ['playlists', 'tracks', 'sessions', 'shareLinks'];

    for (const storeName of stores) {
      const store = await this.getStore(storeName, 'readwrite');
      await new Promise<void>((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    }
  }

  async getStorageSize(): Promise<{ used: number; quota: number }> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return {
        used: estimate.usage || 0,
        quota: estimate.quota || 0
      };
    }
    return { used: 0, quota: 0 };
  }
}

export const databaseService = new DatabaseService();

import type { CacheEntry } from '@/types';

const DB_NAME = 'youtube-music-cache';
const DB_VERSION = 1;

interface StorageDB extends IDBDatabase {
  objectStoreNames: DOMStringList;
}

class StorageService {
  private db: StorageDB | null = null;
  private readonly stores = {
    searchResults: 'searchResults',
    videoMetadata: 'videoMetadata',
    thumbnails: 'thumbnails',
    trending: 'trending',
    searchHistory: 'searchHistory'
  };

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result as StorageDB;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result as StorageDB;

        // Create object stores
        if (!db.objectStoreNames.contains(this.stores.searchResults)) {
          db.createObjectStore(this.stores.searchResults);
        }
        if (!db.objectStoreNames.contains(this.stores.videoMetadata)) {
          db.createObjectStore(this.stores.videoMetadata);
        }
        if (!db.objectStoreNames.contains(this.stores.thumbnails)) {
          db.createObjectStore(this.stores.thumbnails);
        }
        if (!db.objectStoreNames.contains(this.stores.trending)) {
          db.createObjectStore(this.stores.trending);
        }
        if (!db.objectStoreNames.contains(this.stores.searchHistory)) {
          const historyStore = db.createObjectStore(this.stores.searchHistory, {
            keyPath: 'timestamp'
          });
          historyStore.createIndex('query', 'query', { unique: false });
        }
      };
    });
  }

  async set<T>(store: string, key: string, value: T, ttl: number = 300000): Promise<void> {
    if (!this.db) await this.init();

    const cacheEntry: CacheEntry<T> = {
      data: value,
      timestamp: Date.now(),
      ttl
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([store], 'readwrite');
      const objectStore = transaction.objectStore(store);
      const request = objectStore.put(cacheEntry, key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async get<T>(store: string, key: string): Promise<T | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([store], 'readonly');
      const objectStore = transaction.objectStore(store);
      const request = objectStore.get(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const entry = request.result as CacheEntry<T> | undefined;

        if (!entry) {
          resolve(null);
          return;
        }

        // Check if cache entry is still valid
        const now = Date.now();
        if (now - entry.timestamp > entry.ttl) {
          // Cache expired, delete it
          this.delete(store, key);
          resolve(null);
          return;
        }

        resolve(entry.data);
      };
    });
  }

  async delete(store: string, key: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([store], 'readwrite');
      const objectStore = transaction.objectStore(store);
      const request = objectStore.delete(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async clear(store: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([store], 'readwrite');
      const objectStore = transaction.objectStore(store);
      const request = objectStore.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async clearAll(): Promise<void> {
    for (const store of Object.values(this.stores)) {
      await this.clear(store);
    }
  }

  async getStorageEstimate(): Promise<{ usage: number; quota: number; percentage: number }> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      const usage = estimate.usage || 0;
      const quota = estimate.quota || 0;
      const percentage = quota > 0 ? (usage / quota) * 100 : 0;

      return { usage, quota, percentage };
    }

    return { usage: 0, quota: 0, percentage: 0 };
  }

  // Search history specific methods
  async addSearchHistory(query: string, filters?: Record<string, unknown>): Promise<void> {
    if (!this.db) await this.init();

    const entry = {
      query,
      timestamp: Date.now(),
      filters
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.stores.searchHistory], 'readwrite');
      const objectStore = transaction.objectStore(this.stores.searchHistory);
      const request = objectStore.add(entry);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        // Limit history to 50 entries
        this.limitSearchHistory(50);
        resolve();
      };
    });
  }

  async getSearchHistory(limit: number = 10): Promise<{ query: string; timestamp: number }[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.stores.searchHistory], 'readonly');
      const objectStore = transaction.objectStore(this.stores.searchHistory);
      const request = objectStore.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const results = request.result || [];
        // Sort by timestamp descending and limit
        const sorted = results
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, limit);
        resolve(sorted);
      };
    });
  }

  private async limitSearchHistory(maxEntries: number): Promise<void> {
    if (!this.db) return;

    const transaction = this.db.transaction([this.stores.searchHistory], 'readwrite');
    const objectStore = transaction.objectStore(this.stores.searchHistory);
    const request = objectStore.getAll();

    request.onsuccess = () => {
      const results = request.result || [];
      if (results.length > maxEntries) {
        const sorted = results.sort((a, b) => b.timestamp - a.timestamp);
        const toDelete = sorted.slice(maxEntries);

        toDelete.forEach((entry) => {
          objectStore.delete(entry.timestamp);
        });
      }
    };
  }

  async clearSearchHistory(): Promise<void> {
    return this.clear(this.stores.searchHistory);
  }

  getStores() {
    return this.stores;
  }
}

export const storageService = new StorageService();

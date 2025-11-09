import { useState, useEffect } from 'react';
import { storageService } from '@services/storage';
import type { SearchHistory } from '@/types';

export const useSearchHistory = (limit: number = 10) => {
  const [history, setHistory] = useState<SearchHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadHistory = async () => {
    try {
      setIsLoading(true);
      const data = await storageService.getSearchHistory(limit);
      setHistory(data);
    } catch (error) {
      console.error('Failed to load search history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addToHistory = async (query: string, filters?: any) => {
    try {
      await storageService.addSearchHistory(query, filters);
      await loadHistory();
    } catch (error) {
      console.error('Failed to add to search history:', error);
    }
  };

  const clearHistory = async () => {
    try {
      await storageService.clearSearchHistory();
      setHistory([]);
    } catch (error) {
      console.error('Failed to clear search history:', error);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return {
    history,
    isLoading,
    addToHistory,
    clearHistory,
    refreshHistory: loadHistory
  };
};

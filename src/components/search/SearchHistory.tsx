import type { SearchHistory as SearchHistoryType } from '@/types';
import { Button } from '@components/common';
import { formatRelativeTime } from '@/utils';
import { History, ArrowUpRight, Trash2 } from 'lucide-react';

interface SearchHistoryProps {
  history: SearchHistoryType[];
  onSelectHistory: (query: string) => void;
  onClearHistory: () => void;
}

export const SearchHistory = ({
  history,
  onSelectHistory,
  onClearHistory
}: SearchHistoryProps) => {
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Recent Searches</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearHistory}
          className="text-xs gap-1 text-text-light-secondary dark:text-text-dark-secondary hover:text-red-500"
        >
          <Trash2 className="w-3 h-3" />
          Clear all
        </Button>
      </div>

      <div className="space-y-2">
        {history.slice(0, 5).map((item) => (
          <div
            key={item.timestamp}
            onClick={() => onSelectHistory(item.query)}
            className="group flex items-center justify-between p-3 rounded-lg card hover:shadow-md cursor-pointer transition-all active:scale-[0.98]"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <History className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.query}</p>
                <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                  {formatRelativeTime(new Date(item.timestamp).toISOString())}
                </p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-text-light-secondary dark:text-text-dark-secondary group-hover:text-primary transition-colors" />
          </div>
        ))}
      </div>
    </div>
  );
};

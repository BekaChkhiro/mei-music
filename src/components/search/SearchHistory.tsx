import type { SearchHistory as SearchHistoryType } from '@/types';
import { Button } from '@components/common';
import { formatRelativeTime } from '@/utils';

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
    <div className="mb-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm">Recent Searches</h3>
        <Button variant="ghost" size="sm" onClick={onClearHistory} className="!text-xs">
          Clear all
        </Button>
      </div>

      <div className="space-y-2">
        {history.map((item) => (
          <div
            key={item.timestamp}
            onClick={() => onSelectHistory(item.query)}
            className="flex items-center justify-between p-3 rounded-lg bg-background-light-secondary dark:bg-background-dark-secondary hover:bg-background-light-tertiary dark:hover:bg-background-dark-tertiary cursor-pointer transition-colors"
          >
            <div className="flex items-center space-x-3 flex-1 min-w-0">
              <span className="text-text-light-secondary dark:text-text-dark-secondary">
                🔍
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.query}</p>
                <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                  {formatRelativeTime(new Date(item.timestamp).toISOString())}
                </p>
              </div>
            </div>
            <span className="text-text-light-secondary dark:text-text-dark-secondary text-xl">
              ↗
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

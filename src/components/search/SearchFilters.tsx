import { useState } from 'react';
import type { SearchFilters as Filters } from '@/types';
import { Button } from '@components/common';
import { Clock, Calendar, ArrowUpDown, RotateCcw, Check } from 'lucide-react';

interface SearchFiltersProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  onClose: () => void;
}

export const SearchFilters = ({ filters, onFiltersChange, onClose }: SearchFiltersProps) => {
  const [localFilters, setLocalFilters] = useState<Filters>(filters);

  const handleApply = () => {
    onFiltersChange(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters: Filters = {
      duration: 'any',
      uploadDate: 'any',
      sortBy: 'relevance'
    };
    setLocalFilters(resetFilters);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Duration</h3>
        </div>
        <div className="space-y-2">
          {[
            { value: 'any', label: 'Any duration' },
            { value: 'short', label: 'Short (< 4 minutes)' },
            { value: 'medium', label: 'Medium (4-20 minutes)' },
            { value: 'long', label: 'Long (> 20 minutes)' }
          ].map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors"
            >
              <input
                type="radio"
                name="duration"
                value={option.value}
                checked={localFilters.duration === option.value}
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, duration: e.target.value as any })
                }
                className="accent-primary w-4 h-4"
              />
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Upload Date</h3>
        </div>
        <div className="space-y-2">
          {[
            { value: 'any', label: 'Any time' },
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This week' },
            { value: 'month', label: 'This month' },
            { value: 'year', label: 'This year' }
          ].map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors"
            >
              <input
                type="radio"
                name="uploadDate"
                value={option.value}
                checked={localFilters.uploadDate === option.value}
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, uploadDate: e.target.value as any })
                }
                className="accent-primary w-4 h-4"
              />
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <ArrowUpDown className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Sort By</h3>
        </div>
        <div className="space-y-2">
          {[
            { value: 'relevance', label: 'Relevance' },
            { value: 'date', label: 'Upload date' },
            { value: 'viewCount', label: 'View count' },
            { value: 'rating', label: 'Rating' }
          ].map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors"
            >
              <input
                type="radio"
                name="sortBy"
                value={option.value}
                checked={localFilters.sortBy === option.value}
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, sortBy: e.target.value as any })
                }
                className="accent-primary w-4 h-4"
              />
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t border-background-light-tertiary dark:border-background-dark-tertiary">
        <Button variant="secondary" onClick={handleReset} className="flex-1 gap-2">
          <RotateCcw className="w-4 h-4" />
          Reset
        </Button>
        <Button variant="primary" onClick={handleApply} className="flex-1 gap-2">
          <Check className="w-4 h-4" />
          Apply
        </Button>
      </div>
    </div>
  );
};

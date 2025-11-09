import { useState } from 'react';
import type { SearchFilters as Filters } from '@/types';
import { Button } from '@components/common';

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
        <h3 className="font-semibold mb-3">Duration</h3>
        <div className="space-y-2">
          {[
            { value: 'any', label: 'Any duration' },
            { value: 'short', label: 'Short (< 4 minutes)' },
            { value: 'medium', label: 'Medium (4-20 minutes)' },
            { value: 'long', label: 'Long (> 20 minutes)' }
          ].map((option) => (
            <label key={option.value} className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="duration"
                value={option.value}
                checked={localFilters.duration === option.value}
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, duration: e.target.value as any })
                }
                className="accent-primary"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-3">Upload Date</h3>
        <div className="space-y-2">
          {[
            { value: 'any', label: 'Any time' },
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This week' },
            { value: 'month', label: 'This month' },
            { value: 'year', label: 'This year' }
          ].map((option) => (
            <label key={option.value} className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="uploadDate"
                value={option.value}
                checked={localFilters.uploadDate === option.value}
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, uploadDate: e.target.value as any })
                }
                className="accent-primary"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-3">Sort By</h3>
        <div className="space-y-2">
          {[
            { value: 'relevance', label: 'Relevance' },
            { value: 'date', label: 'Upload date' },
            { value: 'viewCount', label: 'View count' },
            { value: 'rating', label: 'Rating' }
          ].map((option) => (
            <label key={option.value} className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="sortBy"
                value={option.value}
                checked={localFilters.sortBy === option.value}
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, sortBy: e.target.value as any })
                }
                className="accent-primary"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex space-x-3 pt-4">
        <Button variant="secondary" onClick={handleReset} className="flex-1">
          Reset
        </Button>
        <Button variant="primary" onClick={handleApply} className="flex-1">
          Apply Filters
        </Button>
      </div>
    </div>
  );
};

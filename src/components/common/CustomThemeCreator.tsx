import { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Input } from './Input';
import { createCustomTheme } from '../../types/themes';
import type { ColorThemeConfig } from '../../types/themes';

interface CustomThemeCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateTheme: (theme: ColorThemeConfig) => void;
}

export const CustomThemeCreator = ({ isOpen, onClose, onCreateTheme }: CustomThemeCreatorProps) => {
  const [themeName, setThemeName] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#8B5CF6');
  const [accentColor, setAccentColor] = useState('#F59E0B');

  const handleCreate = () => {
    if (!themeName.trim()) {
      return;
    }

    const customTheme = createCustomTheme(primaryColor, accentColor, themeName);
    onCreateTheme(customTheme);

    // Reset form
    setThemeName('');
    setPrimaryColor('#8B5CF6');
    setAccentColor('#F59E0B');
    onClose();
  };

  const handleCancel = () => {
    // Reset form
    setThemeName('');
    setPrimaryColor('#8B5CF6');
    setAccentColor('#F59E0B');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
      title="Create Custom Theme"
      size="sm"
    >
      <div className="space-y-6">
        {/* Theme Name Input */}
        <div>
          <label className="block text-sm font-medium text-text-light dark:text-text-dark mb-2">
            Theme Name
          </label>
          <Input
            value={themeName}
            onChange={(e) => setThemeName(e.target.value)}
            placeholder="e.g., Sunset Vibes"
            className="w-full"
          />
        </div>

        {/* Color Pickers */}
        <div className="grid grid-cols-2 gap-4">
          {/* Primary Color */}
          <div>
            <label className="block text-sm font-medium text-text-light dark:text-text-dark mb-2">
              Primary Color
            </label>
            <div className="space-y-2">
              <div
                className="w-full h-20 rounded-xl border-2 border-background-light-tertiary dark:border-background-dark-tertiary cursor-pointer transition-all hover:scale-105"
                style={{ backgroundColor: primaryColor }}
                onClick={() => document.getElementById('primary-color-input')?.click()}
              />
              <input
                id="primary-color-input"
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-full h-10 cursor-pointer rounded-lg"
              />
              <p className="text-xs text-center text-text-light-secondary dark:text-text-dark-secondary font-mono">
                {primaryColor.toUpperCase()}
              </p>
            </div>
          </div>

          {/* Accent Color */}
          <div>
            <label className="block text-sm font-medium text-text-light dark:text-text-dark mb-2">
              Accent Color
            </label>
            <div className="space-y-2">
              <div
                className="w-full h-20 rounded-xl border-2 border-background-light-tertiary dark:border-background-dark-tertiary cursor-pointer transition-all hover:scale-105"
                style={{ backgroundColor: accentColor }}
                onClick={() => document.getElementById('accent-color-input')?.click()}
              />
              <input
                id="accent-color-input"
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-full h-10 cursor-pointer rounded-lg"
              />
              <p className="text-xs text-center text-text-light-secondary dark:text-text-dark-secondary font-mono">
                {accentColor.toUpperCase()}
              </p>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="p-4 rounded-xl bg-background-light-secondary dark:bg-background-dark-secondary">
          <p className="text-sm font-medium text-text-light dark:text-text-dark mb-3">
            Preview
          </p>
          <div className="space-y-2">
            <div
              className="h-12 rounded-lg shadow-lg transition-all"
              style={{
                background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <div
                className="h-8 rounded-lg"
                style={{ backgroundColor: primaryColor }}
              />
              <div
                className="h-8 rounded-lg"
                style={{ backgroundColor: accentColor }}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onClick={handleCreate}
            disabled={!themeName.trim()}
          >
            Create Theme
          </Button>
        </div>
      </div>
    </Modal>
  );
};

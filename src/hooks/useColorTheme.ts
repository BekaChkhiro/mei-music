import { useState, useEffect } from 'react';
import type { ColorThemeName } from '../types/themes';
import { COLOR_THEMES, DEFAULT_COLOR_THEME } from '../types/themes';

const STORAGE_KEY = 'colorTheme';

// Helper function to convert hex to rgba
const hexToRgba = (hex: string, alpha: number): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// Apply CSS variables to the root element
const applyColorTheme = (themeName: ColorThemeName) => {
  const theme = COLOR_THEMES[themeName];
  const root = document.documentElement;

  // Set primary colors
  root.style.setProperty('--color-primary', theme.primary.DEFAULT);
  root.style.setProperty('--color-primary-light', theme.primary.light);
  root.style.setProperty('--color-primary-dark', theme.primary.dark);

  // Set accent colors
  root.style.setProperty('--color-accent', theme.accent.DEFAULT);
  root.style.setProperty('--color-accent-light', theme.accent.light);
  root.style.setProperty('--color-accent-dark', theme.accent.dark);

  // Set gradient colors
  root.style.setProperty('--color-gradient-from', theme.gradient.from);
  root.style.setProperty('--color-gradient-to', theme.gradient.to);

  // Set shadow colors (with opacity)
  root.style.setProperty('--color-primary-shadow', hexToRgba(theme.primary.DEFAULT, 0.5));
  root.style.setProperty('--color-accent-shadow', hexToRgba(theme.accent.DEFAULT, 0.5));
};

export const useColorTheme = () => {
  const [colorTheme, setColorThemeState] = useState<ColorThemeName>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && stored in COLOR_THEMES) {
        return stored as ColorThemeName;
      }
    } catch (error) {
      console.error('Error reading color theme from localStorage:', error);
    }
    return DEFAULT_COLOR_THEME;
  });

  useEffect(() => {
    // Apply the theme on mount and when it changes
    applyColorTheme(colorTheme);

    // Save to localStorage
    try {
      localStorage.setItem(STORAGE_KEY, colorTheme);
    } catch (error) {
      console.error('Error saving color theme to localStorage:', error);
    }
  }, [colorTheme]);

  const setColorTheme = (theme: ColorThemeName) => {
    if (theme in COLOR_THEMES) {
      setColorThemeState(theme);
    }
  };

  return {
    colorTheme,
    setColorTheme,
    availableThemes: COLOR_THEMES,
  };
};

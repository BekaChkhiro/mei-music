import { useState, useEffect, useCallback } from 'react';
import type { ColorThemeConfig } from '../types/themes';
import { COLOR_THEMES, DEFAULT_COLOR_THEME } from '../types/themes';

const STORAGE_KEY = 'colorTheme';
const CUSTOM_THEMES_KEY = 'customColorThemes';

// Helper function to convert hex to rgba
const hexToRgba = (hex: string, alpha: number): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// Apply CSS variables to the root element
const applyColorThemeConfig = (theme: ColorThemeConfig) => {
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
  const [customThemes, setCustomThemes] = useState<ColorThemeConfig[]>(() => {
    try {
      const stored = localStorage.getItem(CUSTOM_THEMES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error reading custom themes from localStorage:', error);
      return [];
    }
  });

  const [colorTheme, setColorThemeState] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return stored;
      }
    } catch (error) {
      console.error('Error reading color theme from localStorage:', error);
    }
    return DEFAULT_COLOR_THEME;
  });

  // Get all themes (predefined + custom)
  const allThemes = useCallback(() => {
    const themes: Record<string, ColorThemeConfig> = { ...COLOR_THEMES };
    customThemes.forEach(theme => {
      if (theme.id) {
        themes[theme.id] = theme;
      }
    });
    return themes;
  }, [customThemes]);

  useEffect(() => {
    // Apply the theme on mount and when it changes
    const themes = allThemes();
    const theme = themes[colorTheme];
    if (theme) {
      applyColorThemeConfig(theme);
    }

    // Save to localStorage
    try {
      localStorage.setItem(STORAGE_KEY, colorTheme);
    } catch (error) {
      console.error('Error saving color theme to localStorage:', error);
    }
  }, [colorTheme, allThemes]);

  useEffect(() => {
    // Save custom themes to localStorage
    try {
      localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(customThemes));
    } catch (error) {
      console.error('Error saving custom themes to localStorage:', error);
    }
  }, [customThemes]);

  const setColorTheme = (themeId: string) => {
    const themes = allThemes();
    if (themes[themeId]) {
      setColorThemeState(themeId);
    }
  };

  const addCustomTheme = (theme: ColorThemeConfig) => {
    setCustomThemes(prev => [...prev, theme]);
    // Automatically switch to the new custom theme
    if (theme.id) {
      setColorThemeState(theme.id);
    }
  };

  const removeCustomTheme = (themeId: string) => {
    setCustomThemes(prev => prev.filter(t => t.id !== themeId));
    // If the deleted theme was active, switch to default
    if (colorTheme === themeId) {
      setColorThemeState(DEFAULT_COLOR_THEME);
    }
  };

  return {
    colorTheme,
    setColorTheme,
    availableThemes: COLOR_THEMES,
    customThemes,
    allThemes: allThemes(),
    addCustomTheme,
    removeCustomTheme,
  };
};

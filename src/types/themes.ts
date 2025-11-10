export type ColorThemeName =
  | 'purple'
  | 'pink'
  | 'green'
  | 'red'
  | 'yellow'
  | 'orange'
  | 'blue';

export interface ColorThemeConfig {
  name: ColorThemeName;
  displayName: string;
  primary: {
    light: string;
    DEFAULT: string;
    dark: string;
  };
  accent: {
    light: string;
    DEFAULT: string;
    dark: string;
  };
  gradient: {
    from: string;
    to: string;
  };
}

export const COLOR_THEMES: Record<ColorThemeName, ColorThemeConfig> = {
  purple: {
    name: 'purple',
    displayName: 'Purple',
    primary: {
      light: '#A78BFA',
      DEFAULT: '#8B5CF6',
      dark: '#7C3AED',
    },
    accent: {
      light: '#FCD34D',
      DEFAULT: '#F59E0B',
      dark: '#D97706',
    },
    gradient: {
      from: '#8B5CF6',
      to: '#EC4899',
    },
  },
  pink: {
    name: 'pink',
    displayName: 'Pink',
    primary: {
      light: '#F9A8D4',
      DEFAULT: '#EC4899',
      dark: '#DB2777',
    },
    accent: {
      light: '#C084FC',
      DEFAULT: '#A855F7',
      dark: '#9333EA',
    },
    gradient: {
      from: '#EC4899',
      to: '#F472B6',
    },
  },
  green: {
    name: 'green',
    displayName: 'Green',
    primary: {
      light: '#6EE7B7',
      DEFAULT: '#10B981',
      dark: '#059669',
    },
    accent: {
      light: '#6EE7B7',
      DEFAULT: '#34D399',
      dark: '#10B981',
    },
    gradient: {
      from: '#10B981',
      to: '#34D399',
    },
  },
  red: {
    name: 'red',
    displayName: 'Red',
    primary: {
      light: '#FCA5A5',
      DEFAULT: '#EF4444',
      dark: '#DC2626',
    },
    accent: {
      light: '#FED7AA',
      DEFAULT: '#FB923C',
      dark: '#F97316',
    },
    gradient: {
      from: '#EF4444',
      to: '#F59E0B',
    },
  },
  yellow: {
    name: 'yellow',
    displayName: 'Yellow',
    primary: {
      light: '#FDE047',
      DEFAULT: '#EAB308',
      dark: '#CA8A04',
    },
    accent: {
      light: '#FED7AA',
      DEFAULT: '#FB923C',
      dark: '#F97316',
    },
    gradient: {
      from: '#EAB308',
      to: '#F59E0B',
    },
  },
  orange: {
    name: 'orange',
    displayName: 'Orange',
    primary: {
      light: '#FDBA74',
      DEFAULT: '#F97316',
      dark: '#EA580C',
    },
    accent: {
      light: '#FDE047',
      DEFAULT: '#EAB308',
      dark: '#CA8A04',
    },
    gradient: {
      from: '#F97316',
      to: '#FB923C',
    },
  },
  blue: {
    name: 'blue',
    displayName: 'Blue',
    primary: {
      light: '#93C5FD',
      DEFAULT: '#3B82F6',
      dark: '#2563EB',
    },
    accent: {
      light: '#7DD3FC',
      DEFAULT: '#0EA5E9',
      dark: '#0284C7',
    },
    gradient: {
      from: '#3B82F6',
      to: '#0EA5E9',
    },
  },
};

export const DEFAULT_COLOR_THEME: ColorThemeName = 'purple';

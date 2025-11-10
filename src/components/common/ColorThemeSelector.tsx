import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useColorTheme } from '../../hooks/useColorTheme';
import { CustomThemeCreator } from './CustomThemeCreator';
import type { ColorThemeName } from '../../types/themes';

export const ColorThemeSelector = () => {
  const { colorTheme, setColorTheme, availableThemes, customThemes, addCustomTheme, removeCustomTheme } = useColorTheme();
  const [showCreator, setShowCreator] = useState(false);

  const themeOrder: ColorThemeName[] = ['purple', 'pink', 'green', 'blue', 'red', 'orange', 'yellow'];

  const handleDeleteCustomTheme = (e: React.MouseEvent, themeId: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this custom theme?')) {
      removeCustomTheme(themeId);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold text-text-light dark:text-text-dark mb-1">
          Choose Color Theme
        </h3>
        <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary">
          Personalize your experience with vibrant colors
        </p>
      </div>

      {/* Predefined Themes */}
      <div>
        <h4 className="text-sm font-medium text-text-light dark:text-text-dark mb-3">
          Preset Themes
        </h4>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-4">
          {themeOrder.map((themeName) => {
            const theme = availableThemes[themeName];
            const isSelected = colorTheme === themeName;

            return (
              <button
                key={themeName}
                onClick={() => setColorTheme(themeName)}
                className={`
                  relative flex flex-col items-center gap-2.5 p-3 rounded-2xl
                  transition-all duration-300 ease-out group
                  ${isSelected
                    ? 'bg-background-light-secondary dark:bg-background-dark-secondary scale-105'
                    : 'hover:scale-110 hover:bg-background-light-secondary/50 dark:hover:bg-background-dark-secondary/50'
                  }
                `}
                title={theme.displayName}
              >
                <div className={`
                  relative w-16 h-16 rounded-full overflow-hidden
                  transition-all duration-300
                  ${isSelected
                    ? 'shadow-xl ring-3 ring-primary ring-offset-2 ring-offset-background-light dark:ring-offset-background-dark'
                    : 'shadow-lg group-hover:shadow-2xl'
                  }
                `}>
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(135deg, ${theme.primary.DEFAULT} 0%, ${theme.accent.DEFAULT} 100%)`
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {isSelected && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm animate-scale-in">
                      <svg
                        className="w-7 h-7 text-white drop-shadow-lg"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="3"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>
                <span className={`
                  text-xs font-semibold text-center tracking-wide transition-all duration-200
                  ${isSelected
                    ? 'text-primary scale-105'
                    : 'text-text-light-secondary dark:text-text-dark-secondary group-hover:text-text-light dark:group-hover:text-text-dark'
                  }
                `}>
                  {theme.displayName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Themes */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-text-light dark:text-text-dark">
            Custom Themes
          </h4>
          <button
            onClick={() => setShowCreator(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary-dark transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create New
          </button>
        </div>

        {customThemes.length === 0 ? (
          <div className="p-6 rounded-xl border-2 border-dashed border-background-light-tertiary dark:border-background-dark-tertiary text-center">
            <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mb-3">
              No custom themes yet
            </p>
            <button
              onClick={() => setShowCreator(true)}
              className="text-sm text-primary hover:underline font-medium"
            >
              Create your first custom theme
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-4">
            {customThemes.map((theme) => {
              const isSelected = colorTheme === theme.id;

              return (
                <button
                  key={theme.id}
                  onClick={() => theme.id && setColorTheme(theme.id)}
                  className={`
                    relative flex flex-col items-center gap-2.5 p-3 rounded-2xl
                    transition-all duration-300 ease-out group
                    ${isSelected
                      ? 'bg-background-light-secondary dark:bg-background-dark-secondary scale-105'
                      : 'hover:scale-110 hover:bg-background-light-secondary/50 dark:hover:bg-background-dark-secondary/50'
                    }
                  `}
                  title={theme.displayName}
                >
                  {/* Delete button */}
                  <button
                    onClick={(e) => theme.id && handleDeleteCustomTheme(e, theme.id)}
                    className="absolute -top-2 -right-2 z-10 p-1.5 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-600"
                    title="Delete theme"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>

                  <div className={`
                    relative w-16 h-16 rounded-full overflow-hidden
                    transition-all duration-300
                    ${isSelected
                      ? 'shadow-xl ring-3 ring-primary ring-offset-2 ring-offset-background-light dark:ring-offset-background-dark'
                      : 'shadow-lg group-hover:shadow-2xl'
                    }
                  `}>
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(135deg, ${theme.primary.DEFAULT} 0%, ${theme.accent.DEFAULT} 100%)`
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {isSelected && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm animate-scale-in">
                        <svg
                          className="w-7 h-7 text-white drop-shadow-lg"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="3"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <span className={`
                    text-xs font-semibold text-center tracking-wide transition-all duration-200 line-clamp-1
                    ${isSelected
                      ? 'text-primary scale-105'
                      : 'text-text-light-secondary dark:text-text-dark-secondary group-hover:text-text-light dark:group-hover:text-text-dark'
                    }
                  `}>
                    {theme.displayName}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Custom Theme Creator Modal */}
      <CustomThemeCreator
        isOpen={showCreator}
        onClose={() => setShowCreator(false)}
        onCreateTheme={addCustomTheme}
      />
    </div>
  );
};

import { useColorTheme } from '../../hooks/useColorTheme';
import type { ColorThemeName } from '../../types/themes';

export const ColorThemeSelector = () => {
  const { colorTheme, setColorTheme, availableThemes } = useColorTheme();

  const themeOrder: ColorThemeName[] = ['purple', 'pink', 'green', 'blue', 'red', 'orange', 'yellow'];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-text-light dark:text-text-dark mb-1">
          Choose Color Theme
        </h3>
        <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary">
          Personalize your experience with vibrant colors
        </p>
      </div>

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
              {/* Color circle with gradient and shadow */}
              <div className={`
                relative w-16 h-16 rounded-full overflow-hidden
                transition-all duration-300
                ${isSelected
                  ? 'shadow-xl ring-3 ring-primary ring-offset-2 ring-offset-background-light dark:ring-offset-background-dark'
                  : 'shadow-lg group-hover:shadow-2xl'
                }
              `}>
                {/* Gradient background */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(135deg, ${theme.primary.DEFAULT} 0%, ${theme.accent.DEFAULT} 100%)`
                  }}
                />

                {/* Shine effect overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Check mark for selected theme with animation */}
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

              {/* Theme name with better typography */}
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
  );
};

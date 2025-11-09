import { useTheme } from '@hooks/useTheme';
import { Button } from '@components/common';
import { Music2, Sun, Moon, Monitor } from 'lucide-react';

interface HeaderProps {
  onInstallClick?: () => void;
  showInstallButton?: boolean;
}

export const Header = ({ onInstallClick, showInstallButton = false }: HeaderProps) => {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
    } else if (theme === 'dark') {
      setTheme('system');
    } else {
      setTheme('light');
    }
  };

  const ThemeIcon = () => {
    if (theme === 'light') return <Sun className="w-5 h-5" />;
    if (theme === 'dark') return <Moon className="w-5 h-5" />;
    return <Monitor className="w-5 h-5" />;
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background-light/90 dark:bg-background-dark/90 border-b border-background-light-tertiary/50 dark:border-background-dark-tertiary/50 shadow-sm">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-3">
          <div className="text-primary transition-transform hover:scale-110 hover:rotate-12 duration-300">
            <Music2 className="w-8 h-8" strokeWidth={2.5} />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
            Mei Music
          </h1>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="!p-2 !min-h-touch !min-w-touch hover:bg-primary/10 transition-all duration-200"
            aria-label="Toggle theme"
          >
            <span className="transition-transform hover:rotate-12 duration-300">
              <ThemeIcon />
            </span>
          </Button>

          {showInstallButton && onInstallClick && (
            <Button
              variant="primary"
              size="sm"
              onClick={onInstallClick}
            >
              Install
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

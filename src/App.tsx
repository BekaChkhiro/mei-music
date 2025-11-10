import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ErrorBoundary, ToastProvider } from '@components/common';
import { Header, BottomBar } from '@components/layout';
import { MiniPlayer, FullPlayer } from '@components/player';
import { Home, Search, Library, Settings } from '@pages/index';
import { useInstallPrompt } from '@hooks/useInstallPrompt';
import { useColorTheme } from '@hooks/useColorTheme';
import { PlayerProvider } from '@/contexts/PlayerContext';

function App() {
  const { isInstallable, promptInstall } = useInstallPrompt();

  // Initialize color theme on app load
  useColorTheme();

  return (
    <ErrorBoundary>
      <ToastProvider>
        <PlayerProvider>
          <Router>
            <div className="app-container">
              <Header
                onInstallClick={promptInstall}
                showInstallButton={isInstallable}
              />

              <main className="flex-1 overflow-y-auto">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/library" element={<Library />} />
                  <Route path="/settings" element={<Settings />} />
                </Routes>
              </main>

              <BottomBar />

              {/* Player Components */}
              <MiniPlayer />
              <FullPlayer />
            </div>
          </Router>
        </PlayerProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;

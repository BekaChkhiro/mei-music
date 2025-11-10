import { useState, useEffect, useRef } from 'react';
import { useTheme } from '@hooks/useTheme';
import { useDataManagement, useInstallPrompt } from '@/hooks';
import { Button, Modal, Card, ColorThemeSelector } from '@components/common';
import {
  Palette,
  Sun,
  Moon,
  Monitor,
  Database,
  Upload,
  Download,
  HardDrive,
  Trash2,
  Lock,
  Info,
  FileText,
  Bug,
  AlertTriangle,
  Smartphone,
  Download as DownloadIcon,
  CheckCircle,
  Music
} from 'lucide-react';

export const Settings = () => {
  const { theme, setTheme } = useTheme();
  const {
    isExporting,
    isImporting,
    storageInfo,
    exportData,
    importData,
    clearAllData,
    getStorageInfo,
    formatBytes
  } = useDataManagement();
  const { isInstallable, isInstalled, promptInstall } = useInstallPrompt();

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('merge');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getStorageInfo();
  }, [getStorageInfo]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importData(file, importMode);
      setShowImportModal(false);
    }
  };

  const handleClearData = async () => {
    await clearAllData();
    setShowClearConfirm(false);
  };

  const storagePercentage = storageInfo
    ? (storageInfo.used / storageInfo.quota) * 100
    : 0;

  return (
    <div className="p-4 pb-20">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="space-y-4">
        {/* Appearance */}
        <Card padding="md">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Appearance</h3>
          </div>
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors">
              <input
                type="radio"
                name="theme"
                value="light"
                checked={theme === 'light'}
                onChange={() => setTheme('light')}
                className="accent-primary w-5 h-5"
              />
              <Sun className="w-5 h-5" />
              <span>Light Mode</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors">
              <input
                type="radio"
                name="theme"
                value="dark"
                checked={theme === 'dark'}
                onChange={() => setTheme('dark')}
                className="accent-primary w-5 h-5"
              />
              <Moon className="w-5 h-5" />
              <span>Dark Mode</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors">
              <input
                type="radio"
                name="theme"
                value="system"
                checked={theme === 'system'}
                onChange={() => setTheme('system')}
                className="accent-primary w-5 h-5"
              />
              <Monitor className="w-5 h-5" />
              <span>System Default</span>
            </label>
          </div>

          {/* Color Theme Selector */}
          <div className="mt-6 pt-6 border-t border-background-light-tertiary dark:border-background-dark-tertiary">
            <ColorThemeSelector />
          </div>
        </Card>

        {/* Install App */}
        {!isInstalled && (
          <Card padding="md" className="border-2 border-primary/20">
            <div className="flex items-center gap-2 mb-4">
              <Smartphone className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Install App</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 bg-primary/10 rounded-lg">
                <Music className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm mb-1">Enable Background Playback</p>
                  <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                    Install the app to keep music playing when you switch tabs or lock your screen
                  </p>
                </div>
              </div>
              <div className="space-y-2 text-sm text-text-light-secondary dark:text-text-dark-secondary">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>Works offline with cached content</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>Faster loading and better performance</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>Control playback from lock screen</span>
                </div>
              </div>
              {isInstallable ? (
                <Button
                  variant="primary"
                  className="w-full gap-2"
                  onClick={promptInstall}
                >
                  <DownloadIcon className="w-4 h-4" />
                  Install Now
                </Button>
              ) : (
                <div className="p-3 bg-background-light-tertiary dark:bg-background-dark-tertiary rounded-lg text-center">
                  <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                    To install, open this site in Chrome, Safari, or Edge and look for the install option in your browser menu
                  </p>
                </div>
              )}
            </div>
          </Card>
        )}

        {isInstalled && (
          <Card padding="md" className="border-2 border-primary/20">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-primary/10">
                <CheckCircle className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">App Installed</h3>
                <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary">
                  Background playback is enabled
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Data Management */}
        <Card padding="md">
          <div className="flex items-center gap-2 mb-4">
            <Database className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Data & Backup</h3>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mb-2">
                Export all your playlists, library, and listening history
              </p>
              <Button
                variant="primary"
                className="w-full gap-2"
                onClick={exportData}
                disabled={isExporting}
              >
                <Upload className="w-4 h-4" />
                {isExporting ? 'Exporting...' : 'Export All Data'}
              </Button>
            </div>

            <div>
              <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mb-2">
                Import data from a backup file
              </p>
              <Button
                variant="secondary"
                className="w-full gap-2"
                onClick={() => setShowImportModal(true)}
                disabled={isImporting}
              >
                <Download className="w-4 h-4" />
                {isImporting ? 'Importing...' : 'Import Data'}
              </Button>
            </div>
          </div>
        </Card>

        {/* Storage */}
        <Card padding="md">
          <div className="flex items-center gap-2 mb-4">
            <HardDrive className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Storage</h3>
          </div>

          {storageInfo && (
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span>Used: {formatBytes(storageInfo.used)}</span>
                <span>Total: {formatBytes(storageInfo.quota)}</span>
              </div>
              <div className="w-full h-3 bg-background-light-tertiary dark:bg-background-dark-tertiary rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-primary-light transition-all duration-500"
                  style={{ width: `${storagePercentage}%` }}
                />
              </div>
              <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary mt-2">
                {storagePercentage.toFixed(1)}% used
              </p>
            </div>
          )}

          <div>
            <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mb-2">
              Clear all local data including playlists, library, and cache
            </p>
            <Button
              variant="ghost"
              className="w-full text-red-500 hover:bg-red-500/10 gap-2"
              onClick={() => setShowClearConfirm(true)}
            >
              <Trash2 className="w-4 h-4" />
              Clear All Data
            </Button>
          </div>
        </Card>

        {/* Privacy */}
        <Card padding="md">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Privacy</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Incognito Mode</p>
                <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                  Don't save listening history
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-background-light-tertiary dark:bg-background-dark-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Analytics</p>
                <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                  Help improve the app
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-background-light-tertiary dark:bg-background-dark-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>
        </Card>

        {/* About */}
        <Card padding="md">
          <div className="flex items-center gap-2 mb-4">
            <Info className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">About</h3>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center p-2 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors">
              <span className="text-text-light-secondary dark:text-text-dark-secondary">App Name</span>
              <span className="font-medium">Mei Music</span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors">
              <span className="text-text-light-secondary dark:text-text-dark-secondary">Version</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors">
              <span className="text-text-light-secondary dark:text-text-dark-secondary">Build</span>
              <span className="font-medium">{new Date().toISOString().split('T')[0]}</span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-background-light-tertiary dark:border-background-dark-tertiary space-y-2">
            <Button variant="ghost" className="w-full gap-2 justify-start">
              <FileText className="w-4 h-4" />
              View Licenses
            </Button>
            <Button variant="ghost" className="w-full gap-2 justify-start">
              <Bug className="w-4 h-4" />
              Report Issue
            </Button>
          </div>
        </Card>
      </div>

      {/* Import Modal */}
      <Modal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        title="Import Data"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mb-3">
              Choose how to import your data:
            </p>
            <div className="space-y-2">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  value="merge"
                  checked={importMode === 'merge'}
                  onChange={() => setImportMode('merge')}
                  className="accent-primary"
                />
                <div>
                  <p className="font-medium">Merge with existing</p>
                  <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                    Keep current data and add imported items
                  </p>
                </div>
              </label>
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  value="replace"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                  className="accent-primary"
                />
                <div>
                  <p className="font-medium">Replace all data</p>
                  <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                    Delete current data and restore from backup
                  </p>
                </div>
              </label>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="flex space-x-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowImportModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => fileInputRef.current?.click()}
            >
              Select File
            </Button>
          </div>
        </div>
      </Modal>

      {/* Clear Confirmation Modal */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title={
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <span>Clear All Data?</span>
          </div>
        }
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm">
            This will permanently delete all your playlists, library, and listening history.
            This action cannot be undone.
          </p>
          <div className="flex items-center gap-2 p-3 bg-primary/10 border border-primary rounded-lg">
            <Info className="w-4 h-4 text-primary flex-shrink-0" />
            <p className="text-sm text-primary font-semibold">
              We recommend exporting your data first!
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowClearConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              variant="ghost"
              className="flex-1 text-red-500 hover:bg-red-500/10 gap-2"
              onClick={handleClearData}
            >
              <Trash2 className="w-4 h-4" />
              Delete Everything
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

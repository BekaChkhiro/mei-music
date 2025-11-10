import { usePlayer } from '@/contexts/PlayerContext';
import { Button, Modal } from '@components/common';
import { formatDuration, getThumbnailUrl } from '@/utils';
import { useState, useRef, useEffect } from 'react';
import { VolumeControl } from './VolumeControl';
import {
  ChevronDown,
  Music2,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Loader2,
  Shuffle,
  Repeat,
  Repeat1,
  RotateCcw,
  Timer
} from 'lucide-react';

export const FullPlayer = () => {
  const {
    currentTrack,
    isPlaying,
    isLoading,
    isBuffering,
    currentTime,
    duration,
    bufferedTime,
    volume,
    isMuted,
    playbackRate,
    repeatMode,
    shuffleEnabled,
    isExpanded,
    controls
  } = usePlayer();

  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showSleepTimer, setShowSleepTimer] = useState(false);
  const [isDraggingSeek, setIsDraggingSeek] = useState(false);
  const [seekPreview, setSeekPreview] = useState(0);
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepTimerRemaining, setSleepTimerRemaining] = useState<number | null>(null);
  const playerBgRef = useRef<HTMLDivElement>(null);
  const sleepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sleep timer effect
  useEffect(() => {
    if (sleepTimerMinutes !== null && sleepTimerRemaining === null) {
      // Start timer
      setSleepTimerRemaining(sleepTimerMinutes * 60);
    }

    if (sleepTimerRemaining !== null) {
      if (sleepTimerRemaining <= 0) {
        // Timer ended
        controls.pause();
        setSleepTimerMinutes(null);
        setSleepTimerRemaining(null);
        return;
      }

      // Countdown
      sleepTimerRef.current = setInterval(() => {
        setSleepTimerRemaining((prev) => (prev !== null ? prev - 1 : null));
      }, 1000);

      return () => {
        if (sleepTimerRef.current) {
          clearInterval(sleepTimerRef.current);
        }
      };
    }
  }, [sleepTimerMinutes, sleepTimerRemaining, controls]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const buffered = duration > 0 ? (bufferedTime / duration) * 100 : 0;

  const handleClose = () => {
    controls.toggleExpanded();
  };

  const handleSeekStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDraggingSeek(true);
    updateSeekPosition(e);
  };

  const handleSeekMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDraggingSeek) return;
    updateSeekPosition(e);
  };

  const handleSeekEnd = () => {
    if (isDraggingSeek) {
      controls.seekTo(seekPreview);
      setIsDraggingSeek(false);
    }
  };

  const updateSeekPosition = (e: React.MouseEvent | React.TouchEvent) => {
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    setSeekPreview(duration * percentage);
  };

  const handlePlaybackRateChange = (rate: number) => {
    controls.setPlaybackRate(rate);
    setShowSpeedMenu(false);
  };

  const handleRepeatToggle = () => {
    const modes: Array<'none' | 'one' | 'all'> = ['none', 'one', 'all'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    controls.setRepeatMode(nextMode);
  };

  const RepeatIcon = () => {
    if (repeatMode === 'one') return <Repeat1 className="w-5 h-5" />;
    if (repeatMode === 'all') return <Repeat className="w-5 h-5" />;
    return <RotateCcw className="w-5 h-5" />;
  };

  const formatSleepTimer = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSetSleepTimer = (minutes: number) => {
    setSleepTimerMinutes(minutes);
    setSleepTimerRemaining(null); // Will trigger useEffect to start countdown
    setShowSleepTimer(false);
  };

  const handleCancelSleepTimer = () => {
    setSleepTimerMinutes(null);
    setSleepTimerRemaining(null);
    if (sleepTimerRef.current) {
      clearInterval(sleepTimerRef.current);
    }
    setShowSleepTimer(false);
  };

  const playbackRates = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  // Always render youtube-player div for API initialization
  return (
    <>
      {/* YouTube Player Container - Always rendered but hidden */}
      <div className="fixed top-0 left-0 w-0 h-0 overflow-hidden pointer-events-none">
        <div id="youtube-player" style={{ width: '640px', height: '390px' }} />
      </div>

      {/* Full Player UI - Only shown when expanded */}
      {isExpanded && currentTrack && (
        <div className="fixed inset-0 z-50 bg-background-light dark:bg-background-dark overflow-y-auto">
          {/* Background with blurred thumbnail */}
          <div
            ref={playerBgRef}
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url(${getThumbnailUrl(currentTrack.thumbnails) || currentTrack.thumbnail})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(60px)',
              transform: 'scale(1.2)'
            }}
          />

          {/* Content */}
          <div className="relative z-10 flex flex-col min-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between p-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="!p-3 !min-h-touch !min-w-touch hover:bg-primary/10"
                aria-label="Close"
              >
                <ChevronDown className="w-6 h-6" />
              </Button>
              <h3 className="font-semibold text-sm">Now Playing</h3>
              <div className="w-12" />
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20">
              {/* Album Art / Video Thumbnail */}
              <div className="w-full max-w-md aspect-square mb-8 rounded-2xl overflow-hidden shadow-2xl bg-background-dark-tertiary relative group">
                <img
                  src={getThumbnailUrl(currentTrack.thumbnails) || currentTrack.thumbnail}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to gradient if image fails to load
                    e.currentTarget.style.display = 'none';
                    const parent = e.currentTarget.parentElement;
                    if (parent) {
                      const fallback = parent.querySelector('.fallback-gradient');
                      if (fallback) {
                        (fallback as HTMLElement).style.display = 'flex';
                      }
                    }
                  }}
                />
                {/* Fallback gradient (hidden by default) */}
                <div className="fallback-gradient absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent items-center justify-center hidden">
                  <div className="text-center p-8">
                    <Music2 className="w-24 h-24 mx-auto mb-4 text-primary/50" strokeWidth={1.5} />
                    <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary">
                      Audio Only Mode
                    </p>
                  </div>
                </div>
              </div>

              {/* Track Info */}
              <div className="w-full max-w-md text-center mb-8">
                <h2 className="text-2xl font-bold mb-2 line-clamp-2">
                  {currentTrack.title}
                </h2>
                <p className="text-lg text-text-light-secondary dark:text-text-dark-secondary">
                  {currentTrack.channelTitle}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="w-full max-w-md mb-6">
                <div
                  className="relative h-2 bg-background-light-tertiary dark:bg-background-dark-tertiary rounded-full cursor-pointer"
                  onMouseDown={handleSeekStart}
                  onMouseMove={handleSeekMove}
                  onMouseUp={handleSeekEnd}
                  onMouseLeave={handleSeekEnd}
                  onTouchStart={handleSeekStart}
                  onTouchMove={handleSeekMove}
                  onTouchEnd={handleSeekEnd}
                >
                  {/* Buffered */}
                  <div
                    className="absolute h-full bg-background-light-tertiary dark:bg-background-dark-tertiary opacity-50 rounded-full transition-all"
                    style={{ width: `${buffered}%` }}
                  />

                  {/* Progress */}
                  <div
                    className="absolute h-full bg-primary rounded-full transition-all"
                    style={{ width: `${isDraggingSeek ? (seekPreview / duration) * 100 : progress}%` }}
                  />

                  {/* Thumb */}
                  <div
                    className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white dark:bg-primary rounded-full shadow-lg transition-all"
                    style={{ left: `${isDraggingSeek ? (seekPreview / duration) * 100 : progress}%`, marginLeft: '-8px' }}
                  />
                </div>

                {/* Time Labels */}
                <div className="flex justify-between mt-2 text-sm text-text-light-secondary dark:text-text-dark-secondary">
                  <span>{formatDuration(`PT${Math.floor(isDraggingSeek ? seekPreview : currentTime)}S`)}</span>
                  <span>{formatDuration(`PT${Math.floor(duration)}S`)}</span>
                </div>
              </div>

              {/* Main Controls */}
              <div className="w-full max-w-md flex items-center justify-center gap-6 mb-6">
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={controls.previousTrack}
                  className="!p-4 !min-h-touch-lg !min-w-touch-lg hover:bg-primary/10 active:scale-95 transition-all"
                  aria-label="Previous"
                >
                  <SkipBack className="w-7 h-7" />
                </Button>

                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => (isPlaying ? controls.pause() : controls.play())}
                  className="!p-6 !min-h-[72px] !min-w-[72px] !rounded-full shadow-primary active:scale-95 transition-all"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  disabled={isLoading}
                >
                  {isLoading || isBuffering ? (
                    <Loader2 className="w-8 h-8 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="w-8 h-8" fill="currentColor" />
                  ) : (
                    <Play className="w-8 h-8" fill="currentColor" />
                  )}
                </Button>

                <Button
                  variant="ghost"
                  size="lg"
                  onClick={controls.nextTrack}
                  className="!p-4 !min-h-touch-lg !min-w-touch-lg hover:bg-primary/10 active:scale-95 transition-all"
                  aria-label="Next"
                >
                  <SkipForward className="w-7 h-7" />
                </Button>
              </div>

              {/* Secondary Controls */}
              <div className="w-full max-w-md flex items-center justify-between mb-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={controls.toggleShuffle}
                  className={`!p-3 !min-h-touch !min-w-touch hover:bg-primary/10 active:scale-95 transition-all ${shuffleEnabled ? 'text-primary' : ''}`}
                  aria-label="Toggle shuffle"
                >
                  <Shuffle className="w-5 h-5" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRepeatToggle}
                  className={`!p-3 !min-h-touch !min-w-touch hover:bg-primary/10 active:scale-95 transition-all ${repeatMode !== 'none' ? 'text-primary' : ''}`}
                  aria-label="Toggle repeat"
                >
                  <RepeatIcon />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSpeedMenu(true)}
                  className="!p-3 !min-h-touch !min-w-touch hover:bg-primary/10 active:scale-95 transition-all"
                  aria-label="Playback speed"
                >
                  <span className="text-sm font-semibold">{playbackRate}x</span>
                </Button>

                <VolumeControl volume={volume} isMuted={isMuted} onVolumeChange={controls.setVolume} onToggleMute={controls.toggleMute} />

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSleepTimer(true)}
                  className={`!p-3 !min-h-touch !min-w-touch hover:bg-primary/10 active:scale-95 transition-all ${sleepTimerRemaining !== null ? 'text-primary' : ''}`}
                  aria-label="Sleep timer"
                >
                  {sleepTimerRemaining !== null ? (
                    <span className="text-xs font-semibold">{formatSleepTimer(sleepTimerRemaining)}</span>
                  ) : (
                    <Timer className="w-5 h-5" />
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Speed Menu Modal */}
          <Modal
            isOpen={showSpeedMenu}
            onClose={() => setShowSpeedMenu(false)}
            title="Playback Speed"
            size="sm"
          >
            <div className="space-y-2">
              {playbackRates.map((rate) => (
                <button
                  key={rate}
                  onClick={() => handlePlaybackRateChange(rate)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    playbackRate === rate
                      ? 'bg-primary text-white'
                      : 'hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary'
                  }`}
                >
                  {rate}x {rate === 1 && '(Normal)'}
                </button>
              ))}
            </div>
          </Modal>

          {/* Sleep Timer Modal */}
          <Modal
            isOpen={showSleepTimer}
            onClose={() => setShowSleepTimer(false)}
            title="Sleep Timer"
            size="sm"
          >
            <div className="space-y-2">
              {sleepTimerRemaining !== null && (
                <div className="bg-primary/10 border border-primary rounded-lg p-4 mb-4 text-center">
                  <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mb-1">
                    Timer Active
                  </p>
                  <p className="text-2xl font-bold text-primary">
                    {formatSleepTimer(sleepTimerRemaining)}
                  </p>
                </div>
              )}

              {[15, 30, 45, 60].map((minutes) => (
                <button
                  key={minutes}
                  onClick={() => handleSetSleepTimer(minutes)}
                  className={`w-full text-left px-4 py-3 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors ${
                    sleepTimerMinutes === minutes ? 'bg-primary/20 border border-primary' : ''
                  }`}
                >
                  {minutes} minutes
                </button>
              ))}

              {sleepTimerRemaining !== null && (
                <button
                  onClick={handleCancelSleepTimer}
                  className="w-full text-left px-4 py-3 rounded-lg hover:bg-background-light-secondary dark:hover:bg-background-dark-secondary transition-colors text-primary font-semibold"
                >
                  Cancel Timer
                </button>
              )}
            </div>
          </Modal>
        </div>
      )}
    </>
  );
};

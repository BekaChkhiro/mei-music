import { Button } from '@components/common';

interface PlayerControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  repeat: 'none' | 'one' | 'all';
  onRepeatChange: () => void;
  shuffle: boolean;
  onShuffleToggle: () => void;
}

export const PlayerControls = ({
  isPlaying,
  onPlayPause,
  onNext,
  onPrevious,
  repeat,
  onRepeatChange,
  shuffle,
  onShuffleToggle
}: PlayerControlsProps) => {
  const getRepeatIcon = () => {
    if (repeat === 'one') return '🔂';
    if (repeat === 'all') return '🔁';
    return '↻';
  };

  return (
    <div className="flex items-center justify-center space-x-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={onShuffleToggle}
        className={`!p-2 ${shuffle ? 'text-primary' : 'text-text-light-secondary dark:text-text-dark-secondary'}`}
        aria-label="Toggle shuffle"
      >
        <span className="text-xl">🔀</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={onPrevious}
        className="!p-2"
        aria-label="Previous track"
      >
        <span className="text-2xl">⏮️</span>
      </Button>

      <Button
        variant="primary"
        size="lg"
        onClick={onPlayPause}
        className="!p-4 !rounded-full"
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        <span className="text-3xl">{isPlaying ? '⏸️' : '▶️'}</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={onNext}
        className="!p-2"
        aria-label="Next track"
      >
        <span className="text-2xl">⏭️</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={onRepeatChange}
        className={`!p-2 ${repeat !== 'none' ? 'text-primary' : 'text-text-light-secondary dark:text-text-dark-secondary'}`}
        aria-label="Toggle repeat"
      >
        <span className="text-xl">{getRepeatIcon()}</span>
      </Button>
    </div>
  );
};

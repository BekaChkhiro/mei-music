import { useState, useRef } from 'react';
import { Button } from '@components/common';
import { Volume, Volume1, Volume2, VolumeX } from 'lucide-react';

interface VolumeControlProps {
  volume: number;
  isMuted: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
}

export const VolumeControl = ({ volume, isMuted, onVolumeChange, onToggleMute }: VolumeControlProps) => {
  const [showSlider, setShowSlider] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleSliderStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    updateVolume(e);
  };

  const handleSliderMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    updateVolume(e);
  };

  const handleSliderEnd = () => {
    setIsDragging(false);
  };

  const updateVolume = (e: React.MouseEvent | React.TouchEvent) => {
    if (!sliderRef.current) return;

    const rect = sliderRef.current.getBoundingClientRect();
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const y = rect.bottom - clientY; // Inverted for vertical slider
    const percentage = Math.max(0, Math.min(1, y / rect.height));
    onVolumeChange(Math.round(percentage * 100));
  };

  const VolumeIcon = () => {
    if (isMuted || volume === 0) return <VolumeX className="w-5 h-5" />;
    if (volume < 33) return <Volume className="w-5 h-5" />;
    if (volume < 66) return <Volume1 className="w-5 h-5" />;
    return <Volume2 className="w-5 h-5" />;
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowSlider(!showSlider)}
        onDoubleClick={onToggleMute}
        className="!p-3 !min-h-touch !min-w-touch hover:bg-primary/10 active:scale-95 transition-all"
        aria-label={isMuted ? 'Unmute' : 'Mute'}
      >
        <VolumeIcon />
      </Button>

      {showSlider && (
        <>
          {/* Backdrop to close slider */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowSlider(false)}
          />

          {/* Volume slider popup */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 bg-background-light-secondary dark:bg-background-dark-secondary rounded-2xl p-4 shadow-2xl">
            <div className="flex flex-col items-center space-y-3">
              {/* Volume percentage */}
              <span className="text-sm font-semibold text-text-light dark:text-text-dark">
                {isMuted ? 'Muted' : `${volume}%`}
              </span>

              {/* Vertical slider */}
              <div
                ref={sliderRef}
                className="relative w-10 h-32 bg-background-light-tertiary dark:bg-background-dark-tertiary rounded-full cursor-pointer"
                onMouseDown={handleSliderStart}
                onMouseMove={handleSliderMove}
                onMouseUp={handleSliderEnd}
                onMouseLeave={handleSliderEnd}
                onTouchStart={handleSliderStart}
                onTouchMove={handleSliderMove}
                onTouchEnd={handleSliderEnd}
              >
                {/* Volume fill */}
                <div
                  className="absolute bottom-0 left-0 right-0 bg-primary rounded-full transition-all"
                  style={{ height: `${isMuted ? 0 : volume}%` }}
                />

                {/* Thumb */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 w-5 h-5 bg-white dark:bg-primary rounded-full shadow-lg transition-all"
                  style={{
                    bottom: `calc(${isMuted ? 0 : volume}% - 10px)`
                  }}
                />
              </div>

              {/* Mute/Unmute button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleMute}
                className="!p-2 w-full"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                <span className="text-sm">{isMuted ? 'Unmute' : 'Mute'}</span>
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

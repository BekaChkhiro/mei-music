// YouTube IFrame API types
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export type PlayerStateChange =
  | 'unstarted'
  | 'ended'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'cued';

export interface YouTubePlayerEvent {
  target: any;
  data: number;
}

export interface YouTubePlayerOptions {
  videoId: string;
  onReady?: (event: YouTubePlayerEvent) => void;
  onStateChange?: (event: YouTubePlayerEvent) => void;
  onError?: (event: YouTubePlayerEvent) => void;
  onPlaybackQualityChange?: (event: YouTubePlayerEvent) => void;
  onPlaybackRateChange?: (event: YouTubePlayerEvent) => void;
}

class YouTubePlayerService {
  private player: any = null;
  private apiReadyPromise: Promise<void>;
  private currentVideoId: string | null = null;
  private eventListeners: Map<string, Set<Function>> = new Map();

  constructor() {
    this.apiReadyPromise = this.loadYouTubeAPI();
  }

  private loadYouTubeAPI(): Promise<void> {
    return new Promise((resolve) => {
      // Check if API is already loaded
      if (window.YT && window.YT.Player) {
        resolve();
        return;
      }

      // Set up callback
      window.onYouTubeIframeAPIReady = () => {
        resolve();
      };

      // Load the IFrame API script
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      }
    });
  }

  async initialize(containerId: string, options: YouTubePlayerOptions): Promise<void> {
    await this.apiReadyPromise;

    return new Promise((resolve) => {
      this.player = new window.YT.Player(containerId, {
        height: '100%',
        width: '100%',
        videoId: options.videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin
        },
        events: {
          onReady: (event: YouTubePlayerEvent) => {
            this.currentVideoId = options.videoId;
            options.onReady?.(event);
            this.emit('ready', event);
            resolve();
          },
          onStateChange: (event: YouTubePlayerEvent) => {
            options.onStateChange?.(event);
            this.emit('stateChange', event);
          },
          onError: (event: YouTubePlayerEvent) => {
            options.onError?.(event);
            this.emit('error', event);
          },
          onPlaybackQualityChange: (event: YouTubePlayerEvent) => {
            options.onPlaybackQualityChange?.(event);
            this.emit('qualityChange', event);
          },
          onPlaybackRateChange: (event: YouTubePlayerEvent) => {
            options.onPlaybackRateChange?.(event);
            this.emit('rateChange', event);
          }
        }
      });
    });
  }

  on(event: string, callback: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)?.add(callback);
  }

  off(event: string, callback: Function): void {
    this.eventListeners.get(event)?.delete(callback);
  }

  private emit(event: string, data: any): void {
    this.eventListeners.get(event)?.forEach((callback) => callback(data));
  }

  async play(): Promise<void> {
    if (!this.player) throw new Error('Player not initialized');
    await this.player.playVideo();
  }

  pause(): void {
    if (!this.player) throw new Error('Player not initialized');
    this.player.pauseVideo();
  }

  stop(): void {
    if (!this.player) throw new Error('Player not initialized');
    this.player.stopVideo();
  }

  seekTo(seconds: number, allowSeekAhead: boolean = true): void {
    if (!this.player) throw new Error('Player not initialized');
    this.player.seekTo(seconds, allowSeekAhead);
  }

  setVolume(volume: number): void {
    if (!this.player) throw new Error('Player not initialized');
    this.player.setVolume(Math.max(0, Math.min(100, volume)));
  }

  getVolume(): number {
    if (!this.player) return 50;
    return this.player.getVolume();
  }

  mute(): void {
    if (!this.player) throw new Error('Player not initialized');
    this.player.mute();
  }

  unMute(): void {
    if (!this.player) throw new Error('Player not initialized');
    this.player.unMute();
  }

  isMuted(): boolean {
    if (!this.player) return false;
    return this.player.isMuted();
  }

  setPlaybackRate(rate: number): void {
    if (!this.player) throw new Error('Player not initialized');
    const validRates = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
    const closestRate = validRates.reduce((prev, curr) =>
      Math.abs(curr - rate) < Math.abs(prev - rate) ? curr : prev
    );
    this.player.setPlaybackRate(closestRate);
  }

  getPlaybackRate(): number {
    if (!this.player) return 1;
    return this.player.getPlaybackRate();
  }

  getCurrentTime(): number {
    if (!this.player) return 0;
    return this.player.getCurrentTime();
  }

  getDuration(): number {
    if (!this.player) return 0;
    return this.player.getDuration();
  }

  getVideoLoadedFraction(): number {
    if (!this.player) return 0;
    return this.player.getVideoLoadedFraction();
  }

  getPlayerState(): number {
    if (!this.player) return -1;
    return this.player.getPlayerState();
  }

  getPlaybackQuality(): string {
    if (!this.player) return 'default';
    return this.player.getPlaybackQuality();
  }

  setPlaybackQuality(quality: string): void {
    if (!this.player) throw new Error('Player not initialized');
    this.player.setPlaybackQuality(quality);
  }

  getAvailableQualityLevels(): string[] {
    if (!this.player) return [];
    return this.player.getAvailableQualityLevels();
  }

  async loadVideoById(videoId: string, startSeconds: number = 0): Promise<void> {
    if (!this.player) throw new Error('Player not initialized');

    // Wait for API to be ready
    await this.apiReadyPromise;

    this.currentVideoId = videoId;

    // Call YouTube API method
    if (typeof this.player.loadVideoById === 'function') {
      this.player.loadVideoById({
        videoId,
        startSeconds
      });
    } else {
      // Fallback: destroy and reinitialize
      console.warn('loadVideoById not available, reinitializing player');
      this.player.destroy();
      this.player = null;
      throw new Error('Player needs reinitialization');
    }
  }

  async cueVideoById(videoId: string, startSeconds: number = 0): Promise<void> {
    if (!this.player) throw new Error('Player not initialized');
    this.currentVideoId = videoId;
    this.player.cueVideoById({
      videoId,
      startSeconds
    });
  }

  getCurrentVideoId(): string | null {
    return this.currentVideoId;
  }

  destroy(): void {
    if (this.player) {
      this.player.destroy();
      this.player = null;
    }
    this.currentVideoId = null;
    this.eventListeners.clear();
  }

  isReady(): boolean {
    return this.player !== null;
  }

  mapStateToString(state: number): PlayerStateChange {
    const states: { [key: number]: PlayerStateChange } = {
      [-1]: 'unstarted',
      [0]: 'ended',
      [1]: 'playing',
      [2]: 'paused',
      [3]: 'buffering',
      [5]: 'cued'
    };
    return states[state] || 'unstarted';
  }
}

export const youtubePlayerService = new YouTubePlayerService();

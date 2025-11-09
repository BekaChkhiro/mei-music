export interface Video {
  id: string;
  title: string;
  artist: string;
  thumbnail: string;
  thumbnails?: {
    default?: string;
    medium?: string;
    high?: string;
    maxres?: string;
  };
  duration: string;
  durationSeconds?: number;
  channelTitle: string;
  channelId: string;
  publishedAt: string;
  viewCount?: string;
  likeCount?: string;
  description?: string;
  tags?: string[];
  categoryId?: string;
}

export interface Playlist {
  id: string;
  name: string;
  videos: Video[];
  createdAt: string;
  updatedAt: string;
  thumbnail?: string;
}

export interface PlayerState {
  currentTrack: Video | null;
  isPlaying: boolean;
  isLoading: boolean;
  isBuffering: boolean;
  volume: number;
  isMuted: boolean;
  currentTime: number;
  duration: number;
  bufferedTime: number;
  playbackRate: number;
  playbackQuality: string;
  queue: Video[];
  history: Video[];
  currentIndex: number;
  repeatMode: 'none' | 'one' | 'all';
  shuffleEnabled: boolean;
  isExpanded: boolean;
  error: string | null;
}

export interface PlayerControls {
  play: () => Promise<void>;
  pause: () => void;
  stop: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  nextTrack: () => void;
  previousTrack: () => void;
  setPlaybackRate: (rate: number) => void;
  setRepeatMode: (mode: 'none' | 'one' | 'all') => void;
  toggleShuffle: () => void;
  addToQueue: (video: Video) => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  clearQueue: () => void;
  playTrack: (video: Video) => void;
  playFromQueue: (index: number) => void;
  toggleExpanded: () => void;
}

export interface SleepTimerConfig {
  enabled: boolean;
  endTime: number | null;
  duration: number; // in minutes
}

export interface EqualizerBand {
  frequency: number;
  gain: number;
}

export interface AudioSettings {
  bassBoost: number;
  equalizer: EqualizerBand[];
  spatialAudio: boolean;
  loudnessNormalization: boolean;
}

export interface SearchResult {
  videos: Video[];
  nextPageToken?: string;
  prevPageToken?: string;
  totalResults: number;
  pageInfo?: {
    totalResults: number;
    resultsPerPage: number;
  };
}

export interface VideoDetails extends Video {
  statistics: {
    viewCount: string;
    likeCount: string;
    commentCount: string;
  };
  contentDetails: {
    duration: string;
    definition: string;
    caption: string;
  };
}

export interface PlaylistItems {
  items: Video[];
  nextPageToken?: string;
  pageInfo?: {
    totalResults: number;
    resultsPerPage: number;
  };
}

export interface SearchFilters {
  duration?: 'any' | 'short' | 'medium' | 'long';
  uploadDate?: 'any' | 'today' | 'week' | 'month' | 'year';
  sortBy?: 'relevance' | 'date' | 'viewCount' | 'rating';
  type?: 'video' | 'playlist' | 'channel';
}

export interface SearchHistory {
  query: string;
  timestamp: number;
  filters?: SearchFilters;
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export interface Theme {
  mode: 'light' | 'dark';
  primary: string;
  background: string;
  text: string;
}

export interface ToastOptions {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

export interface ModalOptions {
  title: string;
  content: React.ReactNode;
  onClose: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  autoplay: boolean;
  quality: 'auto' | 'high' | 'medium' | 'low';
  notifications: boolean;
}

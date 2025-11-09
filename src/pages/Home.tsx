import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingSection } from '@components/search';
import { Button, Card } from '@components/common';
import { usePlayer } from '@/contexts/PlayerContext';
import { youtubeService } from '@services/youtube';
import type { Video } from '@/types';
import { Flame, Music2, Search, Library, Smartphone, Sparkles } from 'lucide-react';

export const Home = () => {
  const [trendingVideos, setTrendingVideos] = useState<Video[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [isLoadingTrending, setIsLoadingTrending] = useState(true);
  const navigate = useNavigate();
  const { controls } = usePlayer();

  useEffect(() => {
    loadTrendingMusic();
    loadCategories();
  }, []);

  const loadTrendingMusic = async () => {
    try {
      setIsLoadingTrending(true);
      const videos = await youtubeService.getTrendingMusic('US', 25);
      setTrendingVideos(videos);
    } catch (error) {
      console.error('Failed to load trending music:', error);
      showToast({ message: 'Failed to load trending music', type: 'error' });
    } finally {
      setIsLoadingTrending(false);
    }
  };

  const loadCategories = async () => {
    const cats = await youtubeService.getMusicCategories();
    setCategories(cats);
  };

  const handleVideoClick = (video: Video) => {
    controls.playTrack(video);
    showToast({ message: `Now playing: ${video.title}`, type: 'success' });
  };

  const handleCategoryClick = (category: string) => {
    navigate(`/search?q=${encodeURIComponent(category + ' music')}`);
  };

  return (
    <div className="p-4 pb-20">
      {/* Hero Section */}
      <div className="text-center py-8 mb-6">
        <h1 className="text-3xl font-bold mb-2">
          Welcome to <span className="text-primary">Mei Music</span>
        </h1>
        <p className="text-text-light-secondary dark:text-text-dark-secondary">
          Discover and stream your favorite music
        </p>
      </div>

      {/* Trending Music */}
      <TrendingSection
        videos={trendingVideos}
        title={
          <div className="flex items-center gap-2">
            <Flame className="w-6 h-6 text-orange-500" />
            <span>Trending Now</span>
          </div>
        }
        onVideoClick={handleVideoClick}
        isLoading={isLoadingTrending}
      />

      {/* Music Categories */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold">Browse by Genre</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {categories.map((category) => (
            <Card
              key={category.id}
              hover
              padding="md"
              onClick={() => handleCategoryClick(category.id)}
              className="cursor-pointer text-center group"
            >
              <div className="mb-3 flex justify-center">
                <div className="p-3 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <Music2 className="w-6 h-6 text-primary" />
                </div>
              </div>
              <h3 className="font-semibold text-sm">{category.name}</h3>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <div className="card p-6 text-center group">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Search className="w-8 h-8 text-primary" />
            </div>
          </div>
          <h3 className="font-semibold mb-2">Search</h3>
          <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mb-4">
            Find any song, artist, or album
          </p>
          <Button variant="primary" size="sm" onClick={() => navigate('/search')} className="gap-2">
            <Search className="w-4 h-4" />
            Start Searching
          </Button>
        </div>

        <div className="card p-6 text-center group">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Library className="w-8 h-8 text-primary" />
            </div>
          </div>
          <h3 className="font-semibold mb-2">Library</h3>
          <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mb-4">
            Create and manage your playlists
          </p>
          <Button variant="secondary" size="sm" onClick={() => navigate('/library')} className="gap-2">
            <Library className="w-4 h-4" />
            View Library
          </Button>
        </div>

        <div className="card p-6 text-center group">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Smartphone className="w-8 h-8 text-primary" />
            </div>
          </div>
          <h3 className="font-semibold mb-2">Install App</h3>
          <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mb-4">
            Install as an app on your device
          </p>
          <Button variant="secondary" size="sm" onClick={() => navigate('/settings')} className="gap-2">
            <Smartphone className="w-4 h-4" />
            Learn More
          </Button>
        </div>
      </div>

      {/* Features */}
      <div className="mt-8 p-6 card">
        <h3 className="font-semibold text-lg mb-4">✨ Features</h3>
        <ul className="space-y-3 text-sm">
          <li className="flex items-start space-x-3">
            <span className="text-primary">✓</span>
            <span>Stream unlimited music</span>
          </li>
          <li className="flex items-start space-x-3">
            <span className="text-primary">✓</span>
            <span>Works offline with PWA technology</span>
          </li>
          <li className="flex items-start space-x-3">
            <span className="text-primary">✓</span>
            <span>Voice search support</span>
          </li>
          <li className="flex items-start space-x-3">
            <span className="text-primary">✓</span>
            <span>Advanced filters and search options</span>
          </li>
          <li className="flex items-start space-x-3">
            <span className="text-primary">✓</span>
            <span>Dark and light themes</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

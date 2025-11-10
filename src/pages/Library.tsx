import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Library as LibraryIcon,
  Music,
  Mic2,
  Clock,
  Grid3x3,
  List,
  Plus,
  Play,
  Trash2,
  Heart,
  X,
  ChevronDown,
  ChevronUp,
  ListMusic
} from 'lucide-react';
import { Button, Modal, Card } from '@components/common';
import { usePlaylist, useLibrary } from '@/hooks';
import { usePlayer } from '@/contexts/PlayerContext';
import { formatDuration, getThumbnailUrl } from '@/utils';

type Tab = 'playlists' | 'songs' | 'artists' | 'history';

// Helper function to convert LibraryTrack to Video
const convertLibraryTrackToVideo = (track: any): any => {
  return {
    id: track.videoId,
    title: track.title,
    artist: track.artist,
    thumbnail: track.thumbnail,
    thumbnails: track.thumbnails,
    duration: track.duration,
    durationSeconds: track.durationSeconds,
    channelTitle: track.channelTitle,
    channelId: track.channelTitle, // Using channelTitle as fallback
    publishedAt: track.addedAt?.toISOString() || new Date().toISOString(),
    tags: track.tags || []
  };
};

export const Library = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('playlists');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDescription, setNewPlaylistDescription] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'count'>('date');
  const [showSortMenu, setShowSortMenu] = useState(false);

  const { playlists, loadAllPlaylists, createPlaylist, deletePlaylist } = usePlaylist();
  const { tracks, loadTracks, removeTrack, toggleFavorite } = useLibrary();
  const { controls } = usePlayer();

  useEffect(() => {
    loadAllPlaylists();
    loadTracks();
  }, [loadAllPlaylists, loadTracks]);

  const handleCreatePlaylist = async () => {
    if (!newPlaylistName.trim()) return;

    await createPlaylist(newPlaylistName, newPlaylistDescription);
    setNewPlaylistName('');
    setNewPlaylistDescription('');
    setShowCreatePlaylist(false);
  };

  const handleDeletePlaylist = async (id: string, name: string) => {
    if (confirm(`Delete playlist "${name}"?`)) {
      await deletePlaylist(id);
    }
  };

  const handleOpenPlaylist = (playlistId: string) => {
    navigate(`/playlist/${playlistId}`);
  };

  const handlePlayPlaylist = (playlistId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const playlist = playlists.find(p => p.id === playlistId);
    if (playlist && playlist.tracks.length > 0) {
      controls.playTrack(playlist.tracks[0]);
      // Add rest to queue
      playlist.tracks.slice(1).forEach(track => {
        controls.addToQueue(track);
      });
    }
  };

  const handlePlayTrack = (track: typeof tracks[0]) => {
    controls.playTrack(convertLibraryTrackToVideo(track));
  };

  const groupTracksByArtist = () => {
    const grouped = new Map<string, typeof tracks>();
    tracks.forEach(track => {
      const artist = track.artist || track.channelTitle;
      const existing = grouped.get(artist) || [];
      grouped.set(artist, [...existing, track]);
    });
    return Array.from(grouped.entries())
      .map(([artist, tracks]) => ({ artist, tracks }))
      .sort((a, b) => a.artist.localeCompare(b.artist));
  };

  const getSortedPlaylists = () => {
    const sorted = [...playlists];
    switch (sortBy) {
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'date':
        return sorted.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
      case 'count':
        return sorted.sort((a, b) => b.trackCount - a.trackCount);
      default:
        return sorted;
    }
  };

  const getSortedTracks = () => {
    const sorted = [...tracks];
    switch (sortBy) {
      case 'name':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      case 'date':
        return sorted.sort((a, b) => b.addedAt.getTime() - a.addedAt.getTime());
      default:
        return sorted;
    }
  };

  const tabs = [
    { id: 'playlists' as Tab, label: 'Playlists', Icon: ListMusic, count: playlists.length },
    { id: 'songs' as Tab, label: 'Songs', Icon: Music, count: tracks.length },
    { id: 'artists' as Tab, label: 'Artists', Icon: Mic2, count: groupTracksByArtist().length },
    { id: 'history' as Tab, label: 'History', Icon: Clock, count: 0 }
  ];

  return (
    <div className="flex flex-col h-screen pb-32">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background-light dark:bg-background-dark border-b border-background-light-tertiary dark:border-background-dark-tertiary">
        <div className="p-3 md:p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <LibraryIcon className="w-6 h-6 md:w-7 md:h-7 text-primary" />
              <h1 className="text-xl md:text-2xl font-bold">Library</h1>
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                className="!p-2"
              >
                {viewMode === 'grid' ? (
                  <List className="w-5 h-5" />
                ) : (
                  <Grid3x3 className="w-5 h-5" />
                )}
              </Button>
              {activeTab === 'playlists' && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setShowCreatePlaylist(true)}
                  className="text-xs md:text-sm flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden xs:inline">Create</span>
                </Button>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {tabs.map(tab => {
              const TabIcon = tab.Icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 md:px-4 md:py-2 rounded-full text-sm md:text-base font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-background-light-secondary dark:bg-background-dark-secondary text-text-light dark:text-text-dark hover:bg-background-light-tertiary dark:hover:bg-background-dark-tertiary'
                  }`}
                >
                  <TabIcon className="w-4 h-4" />
                  <span className="hidden xs:inline">{tab.label}</span>
                  {tab.count > 0 && (
                    <span className="opacity-70 text-xs">({tab.count})</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sort controls - Mobile Dropdown, Desktop Buttons */}
          <div className="mt-3 relative">
            {/* Mobile: Dropdown */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSortMenu(!showSortMenu)}
                className="w-full justify-between"
              >
                <span>Sort: {sortBy === 'name' ? 'A-Z' : sortBy === 'date' ? 'Recent' : 'Size'}</span>
                {showSortMenu ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </Button>
              {showSortMenu && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-background-light-secondary dark:bg-background-dark-secondary rounded-lg shadow-lg border border-background-light-tertiary dark:border-background-dark-tertiary overflow-hidden z-20">
                  <button
                    onClick={() => {
                      setSortBy('name');
                      setShowSortMenu(false);
                    }}
                    className={`w-full px-4 py-2 text-left transition-colors ${
                      sortBy === 'name'
                        ? 'bg-primary text-white'
                        : 'hover:bg-background-light-tertiary dark:hover:bg-background-dark-tertiary'
                    }`}
                  >
                    A-Z
                  </button>
                  <button
                    onClick={() => {
                      setSortBy('date');
                      setShowSortMenu(false);
                    }}
                    className={`w-full px-4 py-2 text-left transition-colors ${
                      sortBy === 'date'
                        ? 'bg-primary text-white'
                        : 'hover:bg-background-light-tertiary dark:hover:bg-background-dark-tertiary'
                    }`}
                  >
                    Recent
                  </button>
                  {activeTab === 'playlists' && (
                    <button
                      onClick={() => {
                        setSortBy('count');
                        setShowSortMenu(false);
                      }}
                      className={`w-full px-4 py-2 text-left transition-colors ${
                        sortBy === 'count'
                          ? 'bg-primary text-white'
                          : 'hover:bg-background-light-tertiary dark:hover:bg-background-dark-tertiary'
                      }`}
                    >
                      Size
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Desktop: Buttons */}
            <div className="hidden md:flex gap-2">
              <Button
                variant={sortBy === 'name' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setSortBy('name')}
              >
                A-Z
              </Button>
              <Button
                variant={sortBy === 'date' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setSortBy('date')}
              >
                Recent
              </Button>
              {activeTab === 'playlists' && (
                <Button
                  variant={sortBy === 'count' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setSortBy('count')}
                >
                  Size
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 md:p-4">
        {activeTab === 'playlists' && (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4' : 'space-y-2'}>
            {getSortedPlaylists().length === 0 ? (
              <div className="col-span-full text-center py-12">
                <ListMusic className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 text-text-light-secondary dark:text-text-dark-secondary opacity-50" />
                <p className="text-text-light-secondary dark:text-text-dark-secondary mb-4 text-sm md:text-base">
                  No playlists yet
                </p>
                <Button onClick={() => setShowCreatePlaylist(true)} className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Create Your First Playlist
                </Button>
              </div>
            ) : (
              getSortedPlaylists().map(playlist => (
                <Card
                  key={playlist.id}
                  padding="none"
                  hover
                  onClick={() => handleOpenPlaylist(playlist.id)}
                  className="cursor-pointer"
                >
                  <div
                    className={`${viewMode === 'grid' ? 'aspect-square' : 'h-20 md:h-24'} relative overflow-hidden ${
                      playlist.thumbnail
                        ? 'bg-cover bg-center'
                        : 'bg-gradient-to-br from-primary/20 to-primary/5'
                    }`}
                    style={
                      playlist.thumbnail
                        ? { backgroundImage: `url(${playlist.thumbnail})` }
                        : {}
                    }
                  >
                    {!playlist.thumbnail && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Music className="w-12 h-12 md:w-16 md:h-16 opacity-30" />
                      </div>
                    )}
                    {viewMode === 'grid' && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-2.5 md:p-3">
                        <div className="text-white w-full">
                          <h3 className="font-bold text-xs md:text-sm line-clamp-2 mb-0.5">
                            {playlist.name}
                          </h3>
                          <p className="text-xs opacity-90">
                            {playlist.trackCount} {playlist.trackCount === 1 ? 'track' : 'tracks'}
                          </p>
                        </div>
                      </div>
                    )}
                    {viewMode === 'list' && (
                      <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center pl-3">
                        <div className="text-white">
                          <h3 className="font-bold text-sm line-clamp-1">
                            {playlist.name}
                          </h3>
                        </div>
                      </div>
                    )}
                  </div>
                  {viewMode === 'list' && (
                    <div className="p-2.5 md:p-3">
                      <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                        {playlist.trackCount} tracks • {formatDuration(`PT${playlist.totalDuration}S`)}
                      </p>
                    </div>
                  )}
                  <div className="p-2 flex justify-end gap-1.5 border-t border-background-light-tertiary dark:border-background-dark-tertiary">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handlePlayPlaylist(playlist.id, e)}
                      className="!p-1.5 hover:bg-primary/10"
                      title="Play"
                    >
                      <Play className="w-4 h-4 text-primary" fill="currentColor" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePlaylist(playlist.id, playlist.name);
                      }}
                      className="!p-1.5 hover:bg-red-500/10"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'songs' && (
          <div className="space-y-2">
            {getSortedTracks().length === 0 ? (
              <div className="text-center py-12">
                <Music className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 text-text-light-secondary dark:text-text-dark-secondary opacity-50" />
                <p className="text-text-light-secondary dark:text-text-dark-secondary text-sm md:text-base">
                  No songs in library
                </p>
              </div>
            ) : (
              getSortedTracks().map(track => (
                <Card
                  key={track.videoId}
                  hover
                  padding="sm"
                  onClick={() => handlePlayTrack(track)}
                  className="cursor-pointer transition-all active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      <img
                        src={getThumbnailUrl(track.thumbnails) || track.thumbnail}
                        alt={track.title}
                        className="w-14 h-14 md:w-16 md:h-16 rounded-lg object-cover shadow-md"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/40 transition-colors rounded-lg">
                        <Play className="w-8 h-8 opacity-0 hover:opacity-100 text-white" fill="currentColor" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm md:text-base truncate">{track.title}</h3>
                      <p className="text-xs md:text-sm text-text-light-secondary dark:text-text-dark-secondary truncate">
                        {track.artist}
                      </p>
                      <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary opacity-70">
                        {track.playCount} plays
                      </p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(track.videoId);
                        }}
                        className="!p-2 hover:bg-red-500/10"
                        title={track.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <Heart
                          className={`w-5 h-5 ${track.isFavorite ? 'text-red-500' : 'text-gray-400'}`}
                          fill={track.isFavorite ? 'currentColor' : 'none'}
                        />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeTrack(track.videoId);
                        }}
                        className="!p-2 hover:bg-red-500/10"
                        title="Remove from library"
                      >
                        <X className="w-5 h-5 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'artists' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            {groupTracksByArtist().length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Mic2 className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 text-text-light-secondary dark:text-text-dark-secondary opacity-50" />
                <p className="text-text-light-secondary dark:text-text-dark-secondary text-sm md:text-base">
                  No artists found
                </p>
              </div>
            ) : (
              groupTracksByArtist().map(({ artist, tracks }) => {
                const artistThumbnail = tracks[0]?.thumbnail || getThumbnailUrl(tracks[0]?.thumbnails);
                return (
                  <Card
                    key={artist}
                    padding="none"
                    hover
                    className="cursor-pointer transition-all active:scale-[0.98]"
                    onClick={() => {
                      // Play all tracks from this artist
                      if (tracks.length > 0) {
                        controls.playTrack(convertLibraryTrackToVideo(tracks[0]));
                        tracks.slice(1).forEach(track => controls.addToQueue(convertLibraryTrackToVideo(track)));
                      }
                    }}
                  >
                    <div className="flex gap-3 p-3 md:p-4">
                      {/* Artist Avatar */}
                      <div className="relative flex-shrink-0">
                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden bg-gradient-to-br from-primary/30 to-primary/10 shadow-lg">
                          {artistThumbnail ? (
                            <img
                              src={artistThumbnail}
                              alt={artist}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Mic2 className="w-8 h-8 md:w-10 md:h-10" />
                            </div>
                          )}
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/40 transition-colors rounded-full">
                          <Play className="w-6 h-6 md:w-8 md:h-8 opacity-0 hover:opacity-100 text-white" fill="currentColor" />
                        </div>
                      </div>

                      {/* Artist Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-base md:text-lg mb-1 truncate">{artist}</h3>
                        <p className="text-xs md:text-sm text-text-light-secondary dark:text-text-dark-secondary mb-2">
                          {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
                        </p>

                        {/* Top tracks preview */}
                        <div className="space-y-0.5">
                          {tracks.slice(0, 2).map((track, idx) => (
                            <div
                              key={track.videoId}
                              className="text-xs text-text-light-secondary dark:text-text-dark-secondary truncate opacity-80"
                            >
                              {idx + 1}. {track.title}
                            </div>
                          ))}
                          {tracks.length > 2 && (
                            <div className="text-xs text-primary font-medium">
                              +{tracks.length - 2} more
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="text-center py-12">
            <Clock className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 text-text-light-secondary dark:text-text-dark-secondary opacity-50" />
            <p className="text-text-light-secondary dark:text-text-dark-secondary text-sm md:text-base">
              History coming soon
            </p>
          </div>
        )}
      </div>

      {/* Create Playlist Modal */}
      <Modal
        isOpen={showCreatePlaylist}
        onClose={() => setShowCreatePlaylist(false)}
        title="Create Playlist"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Playlist Name</label>
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="My Awesome Playlist"
              className="w-full bg-background-light-secondary dark:bg-background-dark-secondary text-text-light dark:text-text-dark border-2 border-transparent focus:border-primary rounded-lg px-4 py-2 outline-none"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Description (Optional)</label>
            <textarea
              value={newPlaylistDescription}
              onChange={(e) => setNewPlaylistDescription(e.target.value)}
              placeholder="Describe your playlist..."
              className="w-full bg-background-light-secondary dark:bg-background-dark-secondary text-text-light dark:text-text-dark border-2 border-transparent focus:border-primary rounded-lg px-4 py-2 outline-none resize-none"
              rows={3}
            />
          </div>
          <div className="flex space-x-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowCreatePlaylist(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={handleCreatePlaylist}
              disabled={!newPlaylistName.trim()}
            >
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

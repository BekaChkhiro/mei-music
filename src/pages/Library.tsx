import { useState, useEffect } from 'react';
import { Button, Modal, Card } from '@components/common';
import { usePlaylist, useLibrary } from '@/hooks';
import { usePlayer } from '@/contexts/PlayerContext';
import { formatDuration, getThumbnailUrl } from '@/utils';

type Tab = 'playlists' | 'songs' | 'artists' | 'history';

export const Library = () => {
  const [activeTab, setActiveTab] = useState<Tab>('playlists');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDescription, setNewPlaylistDescription] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'count'>('date');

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

  const handlePlayPlaylist = (playlistId: string) => {
    const playlist = playlists.find(p => p.id === playlistId);
    if (playlist && playlist.tracks.length > 0) {
      controls.playTrack(playlist.tracks[0]);
      // Add rest to queue
      playlist.tracks.slice(1).forEach(track => {
        controls.addToQueue(track);
      });
    }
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
    { id: 'playlists' as Tab, label: 'Playlists', icon: '📋', count: playlists.length },
    { id: 'songs' as Tab, label: 'Songs', icon: '🎵', count: tracks.length },
    { id: 'artists' as Tab, label: 'Artists', icon: '🎤', count: groupTracksByArtist().length },
    { id: 'history' as Tab, label: 'History', icon: '🕐', count: 0 }
  ];

  return (
    <div className="flex flex-col h-screen pb-32">
      {/* Header */}
      <div className="p-4 border-b border-background-light-tertiary dark:border-background-dark-tertiary">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Library</h1>
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="!p-2"
            >
              <span className="text-xl">{viewMode === 'grid' ? '☰' : '⊞'}</span>
            </Button>
            {activeTab === 'playlists' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowCreatePlaylist(true)}
              >
                + Create
              </Button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 overflow-x-auto scrollbar-hide">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-white'
                  : 'bg-background-light-secondary dark:bg-background-dark-secondary text-text-light dark:text-text-dark'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-2 opacity-70">({tab.count})</span>
              )}
            </button>
          ))}
        </div>

        {/* Sort controls */}
        <div className="mt-4 flex space-x-2">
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

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'playlists' && (
          <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-4' : 'space-y-2'}>
            {getSortedPlaylists().length === 0 ? (
              <div className="col-span-2 text-center py-12">
                <span className="text-6xl mb-4 block">📋</span>
                <p className="text-text-light-secondary dark:text-text-dark-secondary mb-4">
                  No playlists yet
                </p>
                <Button onClick={() => setShowCreatePlaylist(true)}>
                  Create Your First Playlist
                </Button>
              </div>
            ) : (
              getSortedPlaylists().map(playlist => (
                <Card key={playlist.id} padding="none" hover>
                  <div
                    className={`${viewMode === 'grid' ? 'aspect-square' : 'h-24'} relative overflow-hidden ${
                      playlist.thumbnail
                        ? 'bg-cover bg-center'
                        : 'bg-gradient-to-br from-primary/20 to-primary/5'
                    }`}
                    style={
                      playlist.thumbnail
                        ? { backgroundImage: `url(${playlist.thumbnail})` }
                        : {}
                    }
                    onClick={() => handlePlayPlaylist(playlist.id)}
                  >
                    {viewMode === 'grid' && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-3">
                        <div className="text-white">
                          <h3 className="font-bold text-sm line-clamp-2">
                            {playlist.name}
                          </h3>
                          <p className="text-xs opacity-80">
                            {playlist.trackCount} tracks
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  {viewMode === 'list' && (
                    <div className="p-3">
                      <h3 className="font-semibold text-sm">{playlist.name}</h3>
                      <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary">
                        {playlist.trackCount} tracks • {formatDuration(`PT${playlist.totalDuration}S`)}
                      </p>
                    </div>
                  )}
                  <div className="p-2 flex justify-end space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayPlaylist(playlist.id);
                      }}
                      className="!p-1"
                    >
                      ▶️
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePlaylist(playlist.id, playlist.name);
                      }}
                      className="!p-1"
                    >
                      🗑️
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
                <span className="text-6xl mb-4 block">🎵</span>
                <p className="text-text-light-secondary dark:text-text-dark-secondary">
                  No songs in library
                </p>
              </div>
            ) : (
              getSortedTracks().map(track => (
                <Card key={track.videoId} hover padding="sm">
                  <div className="flex items-center space-x-3">
                    <img
                      src={getThumbnailUrl(track.thumbnails) || track.thumbnail}
                      alt={track.title}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate">{track.title}</h3>
                      <p className="text-xs text-text-light-secondary dark:text-text-dark-secondary truncate">
                        {track.artist} • {track.playCount} plays
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleFavorite(track.videoId)}
                      className="!p-2"
                    >
                      <span className="text-xl">{track.isFavorite ? '❤️' : '🤍'}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTrack(track.videoId)}
                      className="!p-2"
                    >
                      <span className="text-xl">✕</span>
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'artists' && (
          <div className="space-y-4">
            {groupTracksByArtist().map(({ artist, tracks }) => (
              <Card key={artist} padding="md">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg">{artist}</h3>
                  <span className="text-sm text-text-light-secondary dark:text-text-dark-secondary">
                    {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
                  </span>
                </div>
                <div className="space-y-1">
                  {tracks.slice(0, 3).map(track => (
                    <div
                      key={track.videoId}
                      className="text-sm text-text-light-secondary dark:text-text-dark-secondary truncate"
                    >
                      {track.title}
                    </div>
                  ))}
                  {tracks.length > 3 && (
                    <div className="text-sm text-primary">
                      +{tracks.length - 3} more
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="text-center py-12">
            <span className="text-6xl mb-4 block">🕐</span>
            <p className="text-text-light-secondary dark:text-text-dark-secondary">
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

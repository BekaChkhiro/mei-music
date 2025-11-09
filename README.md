# YouTube Music PWA

A Progressive Web App (PWA) for streaming music from YouTube, built with React, TypeScript, Vite, and Tailwind CSS.

## Features

### Core Features
- 🎵 Stream music from YouTube with YouTube Data API v3
- 📱 Progressive Web App (installable on mobile and desktop)
- 🌙 Dark/Light mode with system preference detection
- 🎨 Responsive mobile-first design
- 📴 Offline support with service workers
- 🎯 Safe area insets for notched devices

### Search & Discovery
- 🔍 Advanced search with debouncing (500ms delay)
- 🎤 Voice search using Web Speech API
- 🔥 Trending music section
- 🎭 Browse by music genres (Pop, Rock, Hip Hop, etc.)
- 🔄 Infinite scroll pagination
- 📜 Search history (last 50 searches)
- 🎛️ Advanced filters:
  - Duration (Any, Short, Medium, Long)
  - Upload date (Today, This week, This month, This year)
  - Sort by (Relevance, Date, View count, Rating)

### Performance & Caching
- 💾 IndexedDB caching (5min for search, 1hr for videos)
- 🖼️ Lazy loading images with skeleton screens
- 📦 Request batching and deduplication
- 🔄 Retry with exponential backoff
- 🌐 Network-aware thumbnail quality
- 📊 Storage quota management

### Video Features
- ▶️ Enhanced video cards with:
  - Formatted view counts (1.2M views)
  - Relative timestamps (2 days ago)
  - Duration badges
  - More options menu (Add to queue, Share)
- 📤 Native share API integration
- 🔗 Clipboard copy fallback

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Vite PWA Plugin** - PWA functionality with Workbox
- **Service Workers** - Offline caching and background sync

## Project Structure

```
src/
├── components/
│   ├── common/          # Reusable components (Button, Input, Card, etc.)
│   ├── player/          # Player components (Controls, ProgressBar, Volume)
│   ├── search/          # Search-related components
│   └── layout/          # Layout components (Header, BottomBar)
├── pages/               # Page components (Home, Search, Library, Settings)
├── hooks/               # Custom React hooks
├── services/            # API services and utilities
├── utils/               # Helper functions
├── types/               # TypeScript type definitions
└── styles/              # Global styles and themes
```

## Getting Started

### Prerequisites

- Node.js (v20.19.0 or higher recommended)
- npm or yarn

### Installation

1. Install dependencies
```bash
npm install
```

2. Set up environment variables
```bash
cp .env.example .env
```

Edit `.env` and add your YouTube API key:
```
VITE_YOUTUBE_API_KEY=your_api_key_here
VITE_APP_URL=http://localhost:5173
```

**Important**: You need a YouTube Data API v3 key to use the search functionality. See [YOUTUBE_API.md](./YOUTUBE_API.md) for detailed setup instructions.

### Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## PWA Features

### Installation

The app can be installed on:
- **Desktop**: Chrome, Edge, Safari (macOS)
- **Mobile**: Chrome (Android), Safari (iOS)

Users will see an install prompt when visiting the app. The app can also be installed via the browser's menu.

### Offline Support

The service worker caches:
- Static assets (JS, CSS, fonts)
- YouTube thumbnails (CacheFirst strategy)
- API responses (NetworkFirst strategy)

### Manifest

The app includes a web manifest with:
- App name and icons
- Theme colors
- Display mode (standalone)
- Share target integration
- App shortcuts

## PWA Icons

The project includes placeholder SVG icons. To generate production-ready PNG icons, see [ICONS_README.md](./ICONS_README.md).

## Configuration Files

### Vite Configuration (`vite.config.ts`)
- PWA plugin setup
- Path aliases
- Build optimization

### TypeScript Configuration
- `tsconfig.json` - Base TypeScript config
- `tsconfig.app.json` - App-specific config with path aliases
- `tsconfig.node.json` - Node-specific config

### Tailwind Configuration (`tailwind.config.js`)
- Custom color scheme
- Dark mode configuration
- Safe area insets
- Responsive breakpoints

## Deployment

### Vercel

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

### Netlify

1. Build the project:
```bash
npm run build
```

2. Deploy the `dist` folder to Netlify

### Environment Variables

Make sure to set up the following environment variables in your deployment platform:
- `VITE_YOUTUBE_API_KEY`
- `VITE_APP_URL`

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- iOS Safari (iOS 14+)
- Chrome Android (latest)

## Documentation

- [YOUTUBE_API.md](./YOUTUBE_API.md) - Complete YouTube API integration guide
- [ICONS_README.md](./ICONS_README.md) - PWA icon generation instructions

## API Usage

The app uses YouTube Data API v3 with intelligent caching and quota management:

- Daily quota: 10,000 units (~100 searches)
- Search results cached for 5 minutes
- Video metadata cached for 1 hour
- Trending data cached for 1 hour
- Automatic retry with exponential backoff

See [YOUTUBE_API.md](./YOUTUBE_API.md) for detailed API usage and best practices.

## Development Guidelines

### Path Aliases

The project supports the following path aliases:
- `@/` - `./src/`
- `@components/` - `./src/components/`
- `@pages/` - `./src/pages/`
- `@hooks/` - `./src/hooks/`
- `@services/` - `./src/services/`
- `@utils/` - `./src/utils/`
- `@types/` - `./src/types/`
- `@styles/` - `./src/styles/`

### Custom Hooks

- `useDebounce` - Debounce values (used for search)
- `useInfiniteScroll` - Intersection Observer based infinite scroll
- `useVoiceSearch` - Web Speech API integration
- `useSearchHistory` - IndexedDB search history management
- `useTheme` - Theme switching with system detection
- `useInstallPrompt` - PWA installation handling

### Services

- **YouTubeService** (`src/services/youtube.ts`) - YouTube API integration
- **StorageService** (`src/services/storage.ts`) - IndexedDB caching layer

### Utilities

- **Formatters** (`src/utils/formatters.ts`) - View counts, duration, dates
- **Helpers** (`src/utils/helpers.ts`) - Debounce, retry logic, batching

## License

MIT

# PWA Icons Generation

## Generate PNG Icons from SVG

The project includes SVG placeholder icons. To generate the required PNG icons for PWA:

### Option 1: Online Tool
1. Visit https://realfavicongenerator.net/
2. Upload your custom icon design
3. Generate and download all required sizes

### Option 2: Using ImageMagick (Command Line)
```bash
# Install ImageMagick if not already installed
# macOS: brew install imagemagick
# Ubuntu: sudo apt-get install imagemagick

# Generate 192x192 PNG
convert public/pwa-192x192.svg -resize 192x192 public/pwa-192x192.png

# Generate 512x512 PNG
convert public/pwa-512x512.svg -resize 512x512 public/pwa-512x512.png
```

### Option 3: Using Node.js Script
Install sharp:
```bash
npm install -D sharp-cli
```

Generate icons:
```bash
npx sharp-cli -i public/pwa-192x192.svg -o public/pwa-192x192.png resize 192 192
npx sharp-cli -i public/pwa-512x512.svg -o public/pwa-512x512.png resize 512 512
```

## Required Icon Sizes
- **192x192**: Standard PWA icon
- **512x512**: High-resolution PWA icon (also used for splash screens)
- **favicon.ico**: Browser favicon (optional)
- **apple-touch-icon.png**: iOS home screen icon (optional, 180x180)

## Note
The current SVG icons are placeholders. Replace them with your actual app icon design before deploying to production.

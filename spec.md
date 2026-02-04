# ASCII Art Generator

**Built:** 2026-02-03  
**Stack:** React + TypeScript + Vite + Tailwind CSS

## Features

- **Image Upload:** Drag & drop or click to upload (supports JPG, PNG, GIF, WebP)
- **Real-time Conversion:** Converts images to ASCII art instantly
- **Width Control:** Adjustable output width (30-200 characters)
- **Character Sets:**
  - Simple: `.:-=+*#%@`
  - Detailed: 70 character gradient
  - Blocks: `░▒▓█`
  - Minimal: `.-:=+*#`
- **Invert Colors:** Toggle to flip brightness mapping
- **Dark/Light Mode:** Theme toggle
- **Export Options:**
  - Copy to clipboard
  - Download as .txt file
- **Responsive Design:** Works on mobile and desktop

## Technical Notes

- Uses Canvas API for pixel-level image processing
- Brightness calculation uses luminosity method (0.299R + 0.587G + 0.114B)
- Character height compensation (0.5x) for proper aspect ratio
- No external dependencies beyond React and Tailwind

## Links

- **GitHub:** https://github.com/Martyrius/ascii-art-generator
- **Live:** https://ascii-art-forge.netlify.app

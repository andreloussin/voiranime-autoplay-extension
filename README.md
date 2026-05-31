# VoirAnime Autoplay Extension

A lightweight Chrome extension that improves streaming website navigation by restoring the user's preferred video player and automatically advancing to the next episode.

## Features

- Preferred player persistence
- Auto next episode navigation
- Dynamic DOM support for sites that inject content later
- Site adapter architecture for future streaming website support
- Independent feature toggles for each behavior

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourname/voiranime-autoplay-extension.git
   ```
2. Open Chrome.
3. Navigate to `chrome://extensions`.
4. Enable **Developer mode**.
5. Click **Load unpacked** and select the extension folder.

## Project Structure

- `manifest.json` — Chrome Manifest V3 configuration.
- `src/content/` — Content script modules executed on streaming pages.
- `src/storage/` — Storage abstraction around `chrome.storage.local`.
- `src/utils/` — Shared helpers for DOM waiting and logging.
- `src/popup/` — Popup UI for feature toggles.

## How It Works

### Player selection tracking
The content script detects clicks on player selection controls and stores the selected player selector, label, or value in Chrome local storage.

### Storage mechanism
A storage layer abstracts `chrome.storage.local` and keeps feature flags plus preferred player selections separate from page logic.

### Video end detection
The extension watches `video` elements and listens for the `ended` event. When playback ends, it triggers next episode navigation if enabled.

### Next episode navigation
The extension checks for a next episode button and clicks it. If no button is found, it dispatches keyboard navigation events as a fallback.

## Development

### Add support for a new streaming website
1. Open `src/content/site-registry.js`.
2. Add a new adapter entry to the `SITE_ADAPTERS` array.
3. Configure `hostname`, selectors, and custom handlers.
4. Ensure the adapter appears before the generic fallback.

### Create a site adapter
Each adapter should include:
- `hostname` — string or RegExp matcher.
- `playerSelector` — CSS selector for player options.
- `videoSelector` — CSS selector for video elements.
- `nextEpisodeSelector` — CSS selector for next episode navigation.
- `restorePreferredPlayer()` — optional custom restoration logic.
- `navigateToNextEpisode()` — optional custom navigation logic.

### Debug extension behavior
- Open the page where the extension runs.
- Open DevTools and inspect the Console.
- Look for `[AutoNextPlayer]` messages.

## Future Improvements

- Options page for advanced configuration
- Per-site settings and overrides
- Chrome sync storage support
- Custom next-episode delay
- Playback statistics and usage tracking

## License

This project is licensed under the MIT License.

See the [LICENSE](./LICENSE) file for details.

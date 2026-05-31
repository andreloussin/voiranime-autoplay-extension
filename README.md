# VoirAnime Autoplay Extension

A lightweight Chrome extension that improves streaming website navigation by restoring the user's preferred video player and automatically advancing to the next episode.

## Features

- Preferred player persistence
- Auto next episode navigation
- Dynamic DOM support for sites that inject content later
- Site adapter architecture for future streaming website support
- Independent feature toggles for each behavior

## Installation

### From Source

1. Clone the repository:

   ```bash
   git clone https://github.com/yourname/voiranime-autoplay-extension.git
   cd voiranime-autoplay-extension
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Build the extension:

   ```bash
   npm run build
   ```

4. Open Chrome.
5. Navigate to: [`chrome://extensions`](chrome://extensions)
6. Enable **Developer mode**.
7. Click **Load unpacked** and select the project root directory.

---

## Build

This project uses ES Modules and bundles content scripts using esbuild.

### Development Build

```bash
npm run build
```

This generates the bundled files used by Chrome:

```text
dist/
├── content.js
└── popup.js
```

### Rebuild After Changes

Whenever source files are modified, rebuild the extension:

```bash
npm run build
```

Then reload the extension from:

```text
chrome://extensions
```

by clicking the **Reload** button.

### Build Architecture

Source files are located in:

```text
src/
├── content/
├── popup/
├── storage/
└── utils/
```

The build process bundles ES Module imports into browser-compatible scripts placed in:

```text
dist/
```

Chrome loads the bundled files rather than the original source modules.

---

## Development

### Debug Extension Behavior

Content script logs are available in the target website's DevTools console:

```text
[AutoNextPlayer] Video detected
[AutoNextPlayer] Preferred player restored
[AutoNextPlayer] Next episode triggered
```

Popup logs can be viewed by inspecting the extension popup from:

```text
chrome://extensions
```

### Development Workflow

1. Modify source files in `src/`.
2. Run: `npm run build`
3. Reload the extension in Chrome.
4. Refresh the target streaming page.
5. Verify behavior using DevTools.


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

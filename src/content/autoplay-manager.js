import { debug } from '../utils/logger.js';
import { observeSelector, disconnectObserver } from './dom-observer.js';

export class AutoplayManager {
  constructor(adapter, settings) {
    this.adapter = adapter;
    this.settings = settings;
    this.videoObserver = null;
    this.attachedVideos = new WeakSet();
    this.boundVideoEnded = this.onVideoEnded.bind(this);
  }

  initialize() {
    if (this.settings.autoNextEpisode) {
      this.attachVideoObservers();
    }
  }

  updateSettings(settings) {
    const wasEnabled = this.settings.autoNextEpisode;
    this.settings = settings;

    if (!wasEnabled && this.settings.autoNextEpisode) {
      this.attachVideoObservers();
    }

    if (wasEnabled && !this.settings.autoNextEpisode) {
      this.disconnectVideoObservers();
      debug('Auto next episode disabled');
    }
  }

  attachVideoObservers() {
    if (this.videoObserver) {
      return;
    }

    const attach = (video) => {
      if (!(video instanceof HTMLVideoElement) || this.attachedVideos.has(video)) {
        return;
      }

      video.addEventListener('ended', this.boundVideoEnded, { passive: true });
      this.attachedVideos.add(video);
      debug('Attached end watcher to video element', video);
    };

    document.querySelectorAll(this.adapter.videoSelector || 'video').forEach(attach);
    this.videoObserver = observeSelector(this.adapter.videoSelector || 'video', attach, document);
    debug('Watching for video elements using selector', this.adapter.videoSelector || 'video');
  }

  disconnectVideoObservers() {
    if (this.videoObserver) {
      disconnectObserver(this.videoObserver);
      this.videoObserver = null;
    }
  }

  destroy() {
    this.disconnectVideoObservers();
  }

  async onVideoEnded(event) {
    if (!this.settings.autoNextEpisode) {
      debug('Auto next episode is disabled; skipping navigation');
      return;
    }

    debug('Video ended detected, triggering next episode');
    const didNavigate = await this.adapter.navigateToNextEpisode();

    if (didNavigate) {
      debug('Next episode action triggered');
    } else {
      debug('Next episode action did not trigger');
    }
  }
}

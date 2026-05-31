import { getPreferredPlayer, setPreferredPlayer } from '../storage/storage.js';
import { debug } from '../utils/logger.js';
import { observeSelector, disconnectObserver } from './dom-observer.js';

export class PlayerManager {
  constructor(adapter, settings) {
    this.adapter = adapter;
    this.settings = settings;
    this.selectionCleaner = null;
    this.restoreObserver = null;
  }

  async initialize() {
    this.attachPlayerSelectionListener();
    if (this.settings.restorePreferredPlayer) {
      await this.restorePreferredPlayer();
    }
  }

  async restorePreferredPlayer() {
    const preference = await getPreferredPlayer(window.location.hostname);
    if (!preference) {
      debug('No stored preferred player for', window.location.hostname);
      return;
    }

    const restored = await this.adapter.restorePreferredPlayer(preference);
    if (restored) {
      debug('Preferred player restored');
      return;
    }

    if (this.restoreObserver) {
      disconnectObserver(this.restoreObserver);
    }

    this.restoreObserver = observeSelector(
      this.adapter.playerSelector,
      async () => {
        const success = await this.adapter.restorePreferredPlayer(preference);
        if (success && this.restoreObserver) {
          disconnectObserver(this.restoreObserver);
          this.restoreObserver = null;
        }
      },
      document
    );

    debug('Waiting for preferred player options to appear');
  }

  attachPlayerSelectionListener() {
    if (typeof this.adapter.detectPlayerSelection !== 'function') {
      return;
    }

    this.selectionCleaner = this.adapter.detectPlayerSelection(async (preference) => {
      await setPreferredPlayer(window.location.hostname, preference);
      debug('Saved preferred player preference', preference);
    });
  }

  updateSettings(settings) {
    const restoreEnabled = this.settings.restorePreferredPlayer;
    this.settings = settings;

    if (this.settings.restorePreferredPlayer && !restoreEnabled) {
      this.restorePreferredPlayer();
    }

    if (!this.settings.restorePreferredPlayer && this.restoreObserver) {
      disconnectObserver(this.restoreObserver);
      this.restoreObserver = null;
      debug('Restore preferred player observer disabled');
    }
  }

  destroy() {
    if (typeof this.selectionCleaner === 'function') {
      this.selectionCleaner();
      this.selectionCleaner = null;
    }

    if (this.restoreObserver) {
      disconnectObserver(this.restoreObserver);
      this.restoreObserver = null;
    }
  }
}

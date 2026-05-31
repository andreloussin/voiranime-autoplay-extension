import { debug } from '../utils/logger.js';
import * as Storage from '../storage/storage.js';
import { getSiteAdapter } from './site-registry.js';
import { PlayerManager } from './player-manager.js';
import { AutoplayManager } from './autoplay-manager.js';

let playerManager = null;
let autoplayManager = null;
let currentUrl = location.href;
const adapter = getSiteAdapter(window.location.hostname);

function waitForDocumentReady() {
  if (document.readyState !== 'loading') {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    window.addEventListener('DOMContentLoaded', resolve, { once: true });
  });
}

function createUrlChangeListener(onChange) {
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;

  history.pushState = function (...args) {
    const result = originalPushState.apply(this, args);
    onChange();
    return result;
  };

  history.replaceState = function (...args) {
    const result = originalReplaceState.apply(this, args);
    onChange();
    return result;
  };

  window.addEventListener('popstate', onChange);

  const observer = new MutationObserver(() => {
    if (location.href !== currentUrl) {
      currentUrl = location.href;
      onChange();
    }
  });

  observer.observe(document, { childList: true, subtree: true });

  return () => {
    observer.disconnect();
    window.removeEventListener('popstate', onChange);
    history.pushState = originalPushState;
    history.replaceState = originalReplaceState;
  };
}

async function initializePage() {
  try {
    await waitForDocumentReady();
    const settings = await Storage.getSettings();

    if (playerManager) {
      playerManager.destroy();
    }
    if (autoplayManager) {
      autoplayManager.destroy();
    }

    playerManager = new PlayerManager(adapter, settings);
    autoplayManager = new AutoplayManager(adapter, settings);

    playerManager.initialize();
    autoplayManager.initialize();
    
    // Notify background script that extension is active
    chrome.runtime.sendMessage({ type: 'EXTENSION_ACTIVE' }).catch(() => {
      // Background script might not be ready yet, ignore
    });
    
    debug('Initialized for', window.location.hostname);
  } catch (error) {
    console.error('[AutoNextPlayer] Initialization failed', error);
  }
}

function handleStorageChanges(changes) {
  if (!changes.settings) {
    return;
  }

  Storage.getSettings()
    .then((settings) => {
      debug('Settings changed', settings);
      if (playerManager) {
        playerManager.updateSettings(settings);
      }
      if (autoplayManager) {
        autoplayManager.updateSettings(settings);
      }
    })
    .catch((error) => {
      console.error('[AutoNextPlayer] Could not refresh settings', error);
    });
}

async function start() {
  await initializePage();
  Storage.addStorageChangeListener(handleStorageChanges);
  createUrlChangeListener(async () => {
    debug('URL change detected');
    await initializePage();
  });
}

start();

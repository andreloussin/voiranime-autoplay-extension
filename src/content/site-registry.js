import { debug } from '../utils/logger.js';

const DEFAULT_PLAYER_SELECTOR = [
  'button[data-player]',
  '[data-player-option]',
  '.player-item',
  '.player-switcher button',
  '[data-player]',
  '[data-player-value]',
  '.player-selector button',
  '.player-selector a'
].join(', ');

const DEFAULT_NEXT_SELECTOR = [
  'a.next-episode',
  'button.next-episode',
  '[data-next]',
  '.next-button',
  '.next-ep',
  'a[rel="next"]'
].join(', ');

const DEFAULT_VIDEO_SELECTOR = 'video';
const DEFAULT_ACTIVE_PLAYER_SELECTOR = '[aria-pressed="true"], [aria-selected="true"], .active, .selected, :checked';

function cssEscape(value) {
  if (typeof value !== 'string') {
    return '';
  }

  if (window.CSS && typeof window.CSS.escape === 'function') {
    return window.CSS.escape(value);
  }

  return value.replace(/([\"'\\\#\.\+\*\~\:\?\|\^\$\[\]\(\)\{\}])/g, '\\$1');
}

function createStableSelector(element) {
  if (!(element instanceof Element)) {
    return '';
  }

  if (element.id) {
    return `#${cssEscape(element.id)}`;
  }

  const stableAttributes = [
    'data-player-value',
    'data-player',
    'data-value',
    'name',
    'aria-label',
    'title'
  ];

  for (const attr of stableAttributes) {
    const value = element.getAttribute(attr);
    if (value) {
      return `${element.tagName.toLowerCase()}[${attr}="${cssEscape(value)}"]`;
    }
  }

  const path = [];
  let current = element;
  while (current && current.nodeType === 1 && current.tagName.toLowerCase() !== 'html') {
    let selector = current.tagName.toLowerCase();
    if (current.classList.length > 0) {
      const classNames = Array.from(current.classList).map((name) => cssEscape(name));
      selector += `.${classNames.join('.')}`;
    }

    const parent = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter((node) => node.tagName === current.tagName);
      if (siblings.length > 1) {
        selector += `:nth-of-type(${siblings.indexOf(current) + 1})`;
      }
    }

    path.unshift(selector);
    current = parent;
  }

  return path.join(' > ');
}

function isPlayerOptionActive(option) {
  if (!(option instanceof Element)) {
    return false;
  }

  if (option.matches(DEFAULT_ACTIVE_PLAYER_SELECTOR)) {
    return true;
  }

  const ariaPressed = option.getAttribute('aria-pressed');
  const ariaSelected = option.getAttribute('aria-selected');
  if (ariaPressed === 'true' || ariaSelected === 'true') {
    return true;
  }

  const activeClasses = ['active', 'selected', 'current'];
  return activeClasses.some((className) => option.classList.contains(className));
}

function createPlayerPreference(option) {
  return {
    selector: createStableSelector(option),
    value: option.dataset.playerValue || option.dataset.player || option.id || option.value || option.getAttribute('value') || null,
    text: option.textContent?.trim() || ''
  };
}

const genericAdapter = {
  name: 'generic',
  hostname: /.*/,
  playerSelector: DEFAULT_PLAYER_SELECTOR,
  playerActiveSelector: DEFAULT_ACTIVE_PLAYER_SELECTOR,
  videoSelector: DEFAULT_VIDEO_SELECTOR,
  nextEpisodeSelector: DEFAULT_NEXT_SELECTOR,

  detectPlayerSelection(onSelection) {
    const handler = (event) => {
      const option = event.target.closest(this.playerSelector);
      if (!option) {
        return;
      }

      const preference = createPlayerPreference(option);
      debug('Detected player selection', preference);
      onSelection(preference);
    };

    document.addEventListener('click', handler, true);
    return () => document.removeEventListener('click', handler, true);
  },

  async restorePreferredPlayer(preference) {
    if (!preference || typeof preference !== 'object') {
      return false;
    }

    const root = document;
    let option = null;

    if (preference.selector) {
      try {
        option = root.querySelector(preference.selector);
      } catch (error) {
        debug('Stored selector is invalid', preference.selector, error);
      }
    }

    const candidates = Array.from(root.querySelectorAll(this.playerSelector));

    if (!option && preference.value) {
      option = candidates.find((candidate) => {
        return (
          candidate.dataset.playerValue === preference.value ||
          candidate.dataset.player === preference.value ||
          candidate.id === preference.value ||
          candidate.value === preference.value ||
          candidate.getAttribute('value') === preference.value
        );
      });
    }

    if (!option && preference.text) {
      option = candidates.find((candidate) => candidate.textContent?.trim() === preference.text);
    }

    if (!option && candidates.length > 0) {
      option = candidates[0];
    }

    if (!option) {
      return false;
    }

    if (isPlayerOptionActive(option)) {
      debug('Preferred player already active');
      return true;
    }

    debug('Restoring preferred player using option', option);
    option.click();
    return true;
  },

  async navigateToNextEpisode() {
    const root = document;
    const nextButton = root.querySelector(this.nextEpisodeSelector);

    if (nextButton) {
      debug('Found next episode element', nextButton);
      nextButton.click();
      return true;
    }

    debug('No next episode button found, falling back to keyboard navigation');
    this.dispatchNavigationKeys();
    return false;
  },

  dispatchNavigationKeys() {
    const keys = ['ArrowRight', 'PageDown'];

    for (const key of keys) {
      const keyboardEvent = new KeyboardEvent('keydown', {
        key,
        code: key,
        bubbles: true,
        cancelable: true
      });
      document.dispatchEvent(keyboardEvent);
    }
  }
};

const SITE_ADAPTERS = [
  genericAdapter
];

export function getSiteAdapter(hostname) {
  const normalizedHost = hostname?.toLowerCase() || '';
  return SITE_ADAPTERS.find((adapter) => {
    if (!adapter.hostname) {
      return false;
    }
    if (adapter.hostname instanceof RegExp) {
      return adapter.hostname.test(normalizedHost);
    }
    return normalizedHost === adapter.hostname.toLowerCase();
  }) || genericAdapter;
}

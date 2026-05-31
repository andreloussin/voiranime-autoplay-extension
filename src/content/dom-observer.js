export function observeSelector(selector, onFound, root = document, options = { childList: true, subtree: true }) {
  if (!root || typeof selector !== 'string') {
    return null;
  }

  const safeCallback = (element) => {
    try {
      onFound(element);
    } catch (error) {
      console.error('[AutoNextPlayer] observeSelector callback failed', error);
    }
  };

  Array.from(root.querySelectorAll(selector)).forEach(safeCallback);

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element)) {
          continue;
        }

        if (node.matches(selector)) {
          safeCallback(node);
        }

        node.querySelectorAll(selector).forEach(safeCallback);
      }
    }
  });

  observer.observe(root, options);
  return observer;
}

export function disconnectObserver(observer) {
  if (observer && typeof observer.disconnect === 'function') {
    observer.disconnect();
  }
}

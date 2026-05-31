export function waitForElement(selector, { root = document, timeout = 10000 } = {}) {
  return new Promise((resolve, reject) => {
    if (!root) {
      reject(new Error('Root element is required for waitForElement')); 
      return;
    }

    const existing = root.querySelector(selector);
    if (existing) {
      resolve(existing);
      return;
    }

    const observer = new MutationObserver(() => {
      const element = root.querySelector(selector);
      if (element) {
        clearTimeout(timer);
        observer.disconnect();
        resolve(element);
      }
    });

    const timer = setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Timed out waiting for element: ${selector}`));
    }, timeout);

    observer.observe(root, {
      childList: true,
      subtree: true
    });
  });
}

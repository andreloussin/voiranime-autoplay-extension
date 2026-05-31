// Track which tabs have the extension active
const activeTabs = new Set();

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EXTENSION_ACTIVE') {
    // Content script is active on this tab
    activeTabs.add(sender.tab.id);
    updateTabIcon(sender.tab.id, true);
    sendResponse({ status: 'icon_updated' });
  } else if (message.type === 'EXTENSION_INACTIVE') {
    // Content script detected no supported content (for future use)
    activeTabs.delete(sender.tab.id);
    updateTabIcon(sender.tab.id, false);
    sendResponse({ status: 'icon_updated' });
  }
});

// Update the icon for a specific tab
async function updateTabIcon(tabId, isActive) {
  const icons = {
    16: isActive ? 'assets/icons/icon16-active.png' : 'assets/icons/icon16.png',
    32: isActive ? 'assets/icons/icon32-active.png' : 'assets/icons/icon32.png'
  };

  try {
    await chrome.action.setIcon({
      tabId: tabId,
      path: icons
    });
  } catch (error) {
    console.error('[AutoNextPlayer] Failed to update icon:', error);
  }
}

// Clean up when tabs are closed
chrome.tabs.onRemoved.addListener((tabId) => {
  activeTabs.delete(tabId);
});

// Reset icons when extension loads
chrome.runtime.onInstalled.addListener(() => {
  activeTabs.clear();
});

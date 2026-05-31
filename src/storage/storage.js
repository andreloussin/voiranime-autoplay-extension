const DEFAULT_SETTINGS = {
  autoNextEpisode: true,
  restorePreferredPlayer: true
};

const STORAGE_KEYS = {
  settings: 'settings',
  preferredPlayers: 'preferredPlayers'
};

function getStorage(keys) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get(keys, (result) => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(error);
        return;
      }
      resolve(result);
    });
  });
}

function setStorage(items) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set(items, () => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

export async function getSettings() {
  const data = await getStorage([STORAGE_KEYS.settings]);
  return {
    ...DEFAULT_SETTINGS,
    ...(data[STORAGE_KEYS.settings] || {})
  };
}

export async function setSettings(settings) {
  await setStorage({
    [STORAGE_KEYS.settings]: {
      ...DEFAULT_SETTINGS,
      ...settings
    }
  });
}

export async function getPreferredPlayer(hostname) {
  const data = await getStorage([STORAGE_KEYS.preferredPlayers]);
  return data[STORAGE_KEYS.preferredPlayers]?.[hostname] ?? null;
}

export async function setPreferredPlayer(hostname, preference) {
  const data = await getStorage([STORAGE_KEYS.preferredPlayers]);
  const preferredPlayers = {
    ...(data[STORAGE_KEYS.preferredPlayers] || {}),
    [hostname]: preference
  };

  await setStorage({
    [STORAGE_KEYS.preferredPlayers]: preferredPlayers
  });
}

export function addStorageChangeListener(callback) {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') {
      return;
    }
    callback(changes);
  });
}

export async function getFeatureFlag(flagName) {
  const settings = await getSettings();
  return Boolean(settings[flagName]);
}

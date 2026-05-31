import { getSettings, setSettings, addStorageChangeListener } from '../storage/storage.js';

const autoNextCheckbox = document.getElementById('autoNextEpisode');
const restorePreferredCheckbox = document.getElementById('restorePreferredPlayer');

function updateUi(settings) {
  autoNextCheckbox.checked = Boolean(settings.autoNextEpisode);
  restorePreferredCheckbox.checked = Boolean(settings.restorePreferredPlayer);
}

async function refreshSettings() {
  const settings = await getSettings();
  updateUi(settings);
}

function saveSettings() {
  return setSettings({
    autoNextEpisode: autoNextCheckbox.checked,
    restorePreferredPlayer: restorePreferredCheckbox.checked
  });
}

function attachListeners() {
  autoNextCheckbox.addEventListener('change', () => {
    saveSettings().catch((error) => console.error('[AutoNextPlayer] Could not save settings', error));
  });

  restorePreferredCheckbox.addEventListener('change', () => {
    saveSettings().catch((error) => console.error('[AutoNextPlayer] Could not save settings', error));
  });

  addStorageChangeListener(() => {
    refreshSettings().catch((error) => console.error('[AutoNextPlayer] Could not refresh settings', error));
  });
}

window.addEventListener('DOMContentLoaded', async () => {
  await refreshSettings();
  attachListeners();
});

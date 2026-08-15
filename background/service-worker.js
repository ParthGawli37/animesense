import { SCHEMA_VERSION, STORAGE_KEYS } from '../config/constants.js';
import { DEFAULT_USER_SETTINGS } from '../models/settings.js';
console.log('[AnimeSense] Service Worker Initializing...');

// Initialize defaults on install
if (typeof chrome !== 'undefined' && chrome.runtime) {
  chrome.runtime.onInstalled.addListener(details => {
    console.log(`[AnimeSense] Extension installed/updated: ${details.reason}`);
    if (chrome.storage && chrome.storage.local) {
      chrome.storage.local.get([STORAGE_KEYS.SCHEMA_VERSION], result => {
        if (!result[STORAGE_KEYS.SCHEMA_VERSION]) {
          chrome.storage.local.set({
            [STORAGE_KEYS.SCHEMA_VERSION]: SCHEMA_VERSION,
            [STORAGE_KEYS.USER_SETTINGS]: DEFAULT_USER_SETTINGS,
            [STORAGE_KEYS.USER_ANIME_STATES]: {},
            [STORAGE_KEYS.INTERACTION_EVENTS]: []
          }, () => {
            console.log('[AnimeSense] Initialized fresh local storage.');
          });
        }
      });
    }
  });

  // Listen for messages from popup or content script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === 'PING') {
      sendResponse({
        status: 'PONG',
        timestamp: Date.now()
      });
      return true;
    }
    return false;
  });
}
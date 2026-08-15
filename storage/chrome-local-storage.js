// Declare chrome type for browser runtime

export class ChromeLocalStorageEngine {
  engineName = 'ChromeLocalStorageEngine';
  isChromeStorageAvailable() {
    return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local !== undefined;
  }
  async get(key) {
    if (!this.isChromeStorageAvailable()) {
      // Fallback to in-memory window/global storage or localStorage if available
      if (typeof localStorage !== 'undefined') {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      }
      return null;
    }
    return new Promise((resolve, reject) => {
      chrome.storage.local.get([key], result => {
        if (chrome.runtime?.lastError) {
          return reject(new Error(chrome.runtime.lastError.message));
        }
        const val = result[key];
        resolve(val !== undefined ? val : null);
      });
    });
  }
  async set(key, value) {
    if (!this.isChromeStorageAvailable()) {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(value));
      }
      return;
    }
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({
        [key]: value
      }, () => {
        if (chrome.runtime?.lastError) {
          return reject(new Error(chrome.runtime.lastError.message));
        }
        resolve();
      });
    });
  }
  async remove(key) {
    if (!this.isChromeStorageAvailable()) {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
      return;
    }
    return new Promise((resolve, reject) => {
      chrome.storage.local.remove([key], () => {
        if (chrome.runtime?.lastError) {
          return reject(new Error(chrome.runtime.lastError.message));
        }
        resolve();
      });
    });
  }
  async clear() {
    if (!this.isChromeStorageAvailable()) {
      if (typeof localStorage !== 'undefined') {
        localStorage.clear();
      }
      return;
    }
    return new Promise((resolve, reject) => {
      chrome.storage.local.clear(() => {
        if (chrome.runtime?.lastError) {
          return reject(new Error(chrome.runtime.lastError.message));
        }
        resolve();
      });
    });
  }
  async getAll() {
    if (!this.isChromeStorageAvailable()) {
      if (typeof localStorage !== 'undefined') {
        const res = {};
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k) {
            try {
              res[k] = JSON.parse(localStorage.getItem(k) || '');
            } catch {
              res[k] = localStorage.getItem(k);
            }
          }
        }
        return res;
      }
      return {};
    }
    return new Promise((resolve, reject) => {
      chrome.storage.local.get(null, items => {
        if (chrome.runtime?.lastError) {
          return reject(new Error(chrome.runtime.lastError.message));
        }
        resolve(items || {});
      });
    });
  }
}
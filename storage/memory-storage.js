export class MemoryStorageEngine {
  engineName = 'MemoryStorageEngine';
  store = new Map();
  async get(key) {
    const serialized = this.store.get(key);
    if (!serialized) return null;
    try {
      return JSON.parse(serialized);
    } catch {
      return null;
    }
  }
  async set(key, value) {
    this.store.set(key, JSON.stringify(value));
  }
  async remove(key) {
    this.store.delete(key);
  }
  async clear() {
    this.store.clear();
  }
  async getAll() {
    const result = {};
    for (const [key, value] of this.store) {
      try {
        result[key] = JSON.parse(value);
      } catch {
        result[key] = value;
      }
    }
    return result;
  }
}
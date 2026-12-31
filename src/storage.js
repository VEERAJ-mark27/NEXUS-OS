export const storage = {
  get(key, fallback = null) {
    try {
      const value = localStorage.getItem(`nexus:${key}`);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`nexus:${key}`, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  remove(key) {
    localStorage.removeItem(`nexus:${key}`);
  }
};

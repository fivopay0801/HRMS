const safeJsonParse = (value) => {
  try {
    return JSON.parse(value);
  } catch (_error) {
    return null;
  }
};

export const placeStorage = {
  set(key, value) {
    if (value === undefined) {
      return;
    }
    const normalizedValue = typeof value === 'string' ? value : JSON.stringify(value);
    localStorage.setItem(key, normalizedValue);
  },
  get(key, fallback = null) {
    const value = localStorage.getItem(key);
    if (value === null) {
      return fallback;
    }
    const parsed = safeJsonParse(value);
    return parsed ?? value;
  },
  remove(key) {
    localStorage.removeItem(key);
  },
  clear() {
    localStorage.clear();
  },
};

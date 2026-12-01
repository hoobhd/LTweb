// Global store for GalaxyDex: dataset loading, localStorage persistence, theme & compare state

const STORAGE_KEYS = {
  favorites: 'galaxydex_favorites',
  compare: 'galaxydex_compare',
  recent: 'galaxydex_recent',
  theme: 'galaxydex_theme'
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore quota errors
  }
}

export const store = {
  data: null,
  favorites: readStorage(STORAGE_KEYS.favorites, []),
  compareIds: readStorage(STORAGE_KEYS.compare, ['samsung-galaxy-s25-ultra', 'iphone-16-pro-max']),
  recentIds: readStorage(STORAGE_KEYS.recent, []),
  theme: localStorage.getItem(STORAGE_KEYS.theme) || 'light',
  listeners: new Set(),

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  notify() {
    this.listeners.forEach((fn) => fn());
  },

  async init() {
    this.applyTheme(this.theme);
    const res = await fetch('./data/phones.json');
    if (!res.ok) throw new Error('Không thể tải dữ liệu điện thoại.');
    this.data = await res.json();
    // Validate saved compareIds against dataset
    const validIds = new Set(this.data.phones.map((p) => p.id));
    this.compareIds = this.compareIds.filter((id) => validIds.has(id)).slice(0, 3);
    this.favorites = this.favorites.filter((id) => validIds.has(id));
    this.recentIds = this.recentIds.filter((id) => validIds.has(id));
    return this.data;
  },

  getPhone(id) {
    return this.data?.phones.find((p) => p.id === id) || null;
  },

  getBrand(id) {
    return this.data?.brands.find((b) => b.id === id) || null;
  },

  applyTheme(theme) {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', this.theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, this.theme);
    } catch {
      // ignore
    }
    this.notify();
  },

  toggleTheme() {
    this.applyTheme(this.theme === 'dark' ? 'light' : 'dark');
  },

  toggleFavorite(id) {
    if (this.favorites.includes(id)) {
      this.favorites = this.favorites.filter((x) => x !== id);
    } else {
      this.favorites = [id, ...this.favorites];
    }
    writeStorage(STORAGE_KEYS.favorites, this.favorites);
    this.notify();
    return this.favorites.includes(id);
  },

  isFavorite(id) {
    return this.favorites.includes(id);
  },

  toggleCompare(id) {
    if (this.compareIds.includes(id)) {
      this.compareIds = this.compareIds.filter((x) => x !== id);
      writeStorage(STORAGE_KEYS.compare, this.compareIds);
      this.notify();
      return { added: false, limitReached: false };
    }
    if (this.compareIds.length >= 3) {
      return { added: false, limitReached: true };
    }
    this.compareIds = [...this.compareIds, id];
    writeStorage(STORAGE_KEYS.compare, this.compareIds);
    this.notify();
    return { added: true, limitReached: false };
  },

  setCompareSlot(index, id) {
    const next = [...this.compareIds];
    if (!id) {
      next.splice(index, 1);
    } else {
      const existingIdx = next.indexOf(id);
      if (existingIdx !== -1 && existingIdx !== index) {
        [next[existingIdx], next[index]] = [next[index], next[existingIdx]];
      } else {
        next[index] = id;
      }
    }
    this.compareIds = [...new Set(next.filter(Boolean))].slice(0, 3);
    writeStorage(STORAGE_KEYS.compare, this.compareIds);
    this.notify();
  },

  clearCompare() {
    this.compareIds = [];
    writeStorage(STORAGE_KEYS.compare, []);
    this.notify();
  },

  addRecent(id) {
    this.recentIds = [id, ...this.recentIds.filter((x) => x !== id)].slice(0, 8);
    writeStorage(STORAGE_KEYS.recent, this.recentIds);
    this.notify();
  }
};

export function updatePageMeta(title, description) {
  document.title = title ? `${title} — GalaxyDex` : 'GalaxyDex — Thư viện điện thoại thông minh';
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && description) {
    metaDesc.setAttribute('content', description);
  }
}

export function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2400);
}

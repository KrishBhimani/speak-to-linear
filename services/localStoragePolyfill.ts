declare const globalThis: {
  localStorage?: unknown;
  window?: { localStorage?: unknown };
} & Record<string, unknown>;

if (typeof globalThis.localStorage === 'undefined') {
  const store: Record<string, string> = {};
  const shim = {
    getItem: (k: string) => (k in store ? store[k] : null),
    setItem: (k: string, v: string) => {
      store[k] = String(v);
    },
    removeItem: (k: string) => {
      delete store[k];
    },
    clear: () => {
      for (const k of Object.keys(store)) delete store[k];
    },
    key: (i: number) => Object.keys(store)[i] ?? null,
    get length() {
      return Object.keys(store).length;
    },
  };
  globalThis.localStorage = shim;
  if (globalThis.window && typeof globalThis.window.localStorage === 'undefined') {
    globalThis.window.localStorage = shim;
  }
}

export {};

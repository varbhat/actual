// Small per-device UI preferences (sidebar collapsed, density…), persisted in
// localStorage like desktop-client's "local prefs".
import { useCallback, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`web-next:${key}`);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

/** Non-hook read, for route loaders. */
export function readLocal<T>(key: string, fallback: T): T {
  return read(key, fallback);
}

/** Non-hook write; doesn't notify subscribers. */
export function writeLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(`web-next:${key}`, JSON.stringify(value));
  } catch {
    /* storage may be unavailable */
  }
}

export function useLocalState<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    cb => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => localStorage.getItem(`web-next:${key}`),
    () => null,
  );
  const parsed = value == null ? fallback : (read(key, fallback) as T);
  const set = useCallback(
    (next: T) => {
      try {
        localStorage.setItem(`web-next:${key}`, JSON.stringify(next));
      } catch {
        /* storage may be unavailable */
      }
      listeners.forEach(l => l());
    },
    [key],
  );
  return [parsed, set] as const;
}

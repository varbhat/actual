// Full-screen progress text while a budget is opened, downloaded, imported
// or duplicated (desktop-client's `app.loadingText`). null = nothing shown.
import { useSyncExternalStore } from 'react';

let text: string | null = null;
const listeners = new Set<() => void>();

export function setLoadingText(next: string | null) {
  text = next;
  listeners.forEach(l => l());
}

export function getLoadingText() {
  return text;
}

export function useLoadingText() {
  return useSyncExternalStore(
    cb => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => text,
  );
}

/** Shows `label` while `fn` runs. */
export async function withLoading<T>(
  label: string,
  fn: () => Promise<T>,
): Promise<T> {
  setLoadingText(label);
  try {
    return await fn();
  } finally {
    setLoadingText(null);
  }
}

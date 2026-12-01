import { useEffect } from 'react';

import { useServerUrl } from '#lib/server';
import { syncNow } from '#lib/syncState';

/** Don't start another sync within this long of the last one we started. */
const MIN_GAP_MS = 30_000;
/** Keep a visible, open app up to date with other devices. */
const INTERVAL_MS = 5 * 60_000;

/**
 * Pull changes made on other devices: once when the budget opens (the old
 * client's FinancesApp did this; loot-core doesn't sync on load by itself),
 * whenever the app comes back to the foreground (tab/window focus, an
 * installed phone app resumed), and every few minutes while visible.
 */
export function useBackgroundSync() {
  const { data: serverUrl } = useServerUrl();
  useEffect(() => {
    if (!serverUrl) return;
    let last = 0;
    const run = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - last < MIN_GAP_MS) return;
      last = now;
      void syncNow().catch(() => {
        // Errors surface through the sync status / sync-event notices.
      });
    };
    // Give the budget a moment to finish opening, like the old client.
    const initial = window.setTimeout(run, 500);
    const interval = window.setInterval(run, INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') run();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', run);
    window.addEventListener('online', run);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', run);
      window.removeEventListener('online', run);
    };
  }, [serverUrl]);
}

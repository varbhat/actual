import { useSyncExternalStore } from 'react';

// App updates, as in desktop-client: (1) the PWA service worker reports a new
// build → "Update now"; (2) a newer Actual release on GitHub → a notice
// (only when "Notify me when an update is available" is on).
import { useQuery } from '@tanstack/react-query';
import { registerSW } from 'virtual:pwa-register';

export { cmpSemanticVersion, isOutdated } from './versions';

export const APP_VERSION: string = import.meta.env.VITE_APP_VERSION ?? 'dev';

let updateReady = false;
let updateSW: (reload?: boolean) => Promise<void> = async () =>
  window.location.reload();
const subs = new Set<() => void>();

/** Registers the service worker (production builds only, like desktop-client). */
export function registerAppServiceWorker() {
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      updateReady = true;
      subs.forEach(s => s());
    },
  });
}

export function useUpdateReady() {
  return useSyncExternalStore(
    cb => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => updateReady,
  );
}

export function applyAppUpdate() {
  return updateSW(true);
}

/** Latest Actual release tag (same public endpoint desktop-client uses). */
export function useLatestVersion(enabled: boolean) {
  return useQuery({
    queryKey: ['app', 'latest-version'],
    enabled,
    staleTime: 6 * 60 * 60 * 1000,
    retry: false,
    queryFn: async (): Promise<string> => {
      try {
        const res = await fetch(
          'https://api.github.com/repos/actualbudget/actual/releases/latest',
        );
        const json = (await res.json()) as { tag_name?: string };
        return json.tag_name ?? 'unknown';
      } catch {
        return 'unknown';
      }
    },
  });
}

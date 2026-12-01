// Sync-server state: configured URL and the signed-in user.
import { useQuery } from '@tanstack/react-query';

import { send } from './backend';

export const serverKeys = {
  url: ['server', 'url'] as const,
  user: ['server', 'user'] as const,
};

export type ServerUser = {
  offline: boolean;
  userName?: string;
  displayName?: string;
  permission?: string;
  loginMethod?: string;
  userId?: string;
  tokenExpired?: boolean;
} | null;

export function useServerUrl() {
  return useQuery({
    queryKey: serverKeys.url,
    queryFn: async () =>
      ((await send('get-server-url')) as string | null) ?? null,
  });
}

export function useServerUser(enabled = true) {
  return useQuery({
    queryKey: serverKeys.user,
    enabled,
    queryFn: async () =>
      ((await send('subscribe-get-user')) as ServerUser) ?? null,
  });
}

/**
 * Where the manager should go first: config (no choice made yet), bootstrap,
 * login, or the file list.
 */
export async function managerGate(): Promise<
  'config' | 'bootstrap' | 'login' | null
> {
  const url = (await send('get-server-url')) as string | null;
  if (!url) {
    const didBootstrap = await send('get-did-bootstrap');
    if (didBootstrap) return null;
    // Same as desktop-client (manager/subscribe/common.tsx): when the app is
    // served by a sync server, use it; otherwise continue without a server.
    // Only a transient network failure asks where the server is.
    const origin = window.location.origin;
    type Probe = {
      error?: string;
      hasServer?: boolean;
      bootstrapped?: boolean;
    };
    // A page that isn't a sync server (e.g. the Vite dev server) answers
    // with HTML, which makes the request throw: treat that as "no server".
    const probe = (await send('subscribe-needs-bootstrap', {
      url: origin,
    }).catch(() => ({ error: 'not-a-server' }))) as Probe;
    if (probe.error || !probe.hasServer) {
      if (probe.error === 'network-failure') return 'config';
      await send('set-server-url', { url: null, validate: false } as never);
      return null;
    }
    await send('set-server-url', { url: origin, validate: false });
    return probe.bootstrapped ? 'login' : 'bootstrap';
  }
  const nb = (await send('subscribe-needs-bootstrap')) as {
    error?: string;
    bootstrapped?: boolean;
  };
  if (nb.error) return null; // offline: show local files
  if (!nb.bootstrapped) return 'bootstrap';
  const user = (await send('subscribe-get-user')) as ServerUser;
  if (!user || user.tokenExpired) return 'login';
  return null;
}

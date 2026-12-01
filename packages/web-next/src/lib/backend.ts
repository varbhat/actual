// Typed bridge to the unchanged loot-core backend.
// There is no OpenAPI spec (loot-core is an in-browser worker driven by
// typed message handlers), so instead of Orval we derive types from
// loot-core's handler map directly.
import {
  init,
  listen,
  send,
  sendCatch,
} from '@actual-app/core/platform/client/connection';
import { q } from '@actual-app/core/shared/query';
import type { Query } from '@actual-app/core/shared/query';

export { listen, q, send, sendCatch };
export type { Query };

let ready: Promise<void> | null = null;

/** Connects to the backend worker once. Safe to call repeatedly. */
export function connectBackend(): Promise<void> {
  ready ??= init().then(() => undefined);
  return ready;
}

/**
 * Like `send`, but for handlers whose failures are expected (server
 * rejections, validation): uses catch mode so loot-core doesn't broadcast its
 * global "server-error" toast, and throws an ordinary Error for the caller
 * to handle (desktop uses `sendCatch` for these).
 */
export async function sendChecked(
  ...args: Parameters<typeof sendCatch>
): Promise<unknown> {
  const { data, error } = (await sendCatch(...args)) as {
    data?: unknown;
    error?: unknown;
  };
  if (error) {
    const message =
      typeof error === 'object' && error && 'message' in error
        ? String((error as { message: unknown }).message)
        : String(error);
    throw new Error(message);
  }
  return data;
}

/** Runs an AQL query and returns its rows. */
export async function runQuery<T = unknown>(query: Query): Promise<T> {
  const { data } = await send('query', query.serialize());
  return data as T;
}

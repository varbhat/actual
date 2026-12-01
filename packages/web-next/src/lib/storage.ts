// The browser storage engine for budget files (desktop-client's
// util/previous-storage.ts and settings/StorageBackendToggle.tsx).
import {
  getStoredStorageBackend,
  setStoredStorageBackend,
  STORAGE_BACKEND_URL_PARAM,
} from '@actual-app/core/platform/client/browser-preload';
import type { StorageBackend } from '@actual-app/core/platform/client/browser-preload';

import { send } from './backend';
import { i18n } from './i18n';

export type { StorageBackend };
export { getStoredStorageBackend };

export type PreviousStorageError =
  | 'budget-in-use'
  | 'other-budgets-moved'
  | 'revert-failed';

/** The engine this worker actually runs, or null if it can't say. */
export async function getActiveStorageBackend(): Promise<StorageBackend | null> {
  try {
    return (await send('storage-info')).backend;
  } catch {
    return null;
  }
}

/** Opts in to the new storage; budgets move when they are next opened. */
export function switchToNewStorage() {
  setStoredStorageBackend('opfs');
  window.location.reload();
}

/**
 * Moves budgets back to the previous engine and reloads on it. With
 * `forBudget`, only that budget (refused while others have moved). Resolves
 * what went wrong; on success the page reloads.
 */
export async function returnToPreviousStorage(
  forBudget?: string,
): Promise<PreviousStorageError | null> {
  const result = await send('storage-revert', { forBudget }).catch(() => ({
    error: 'revert-failed' as const,
  }));
  if ('error' in result) return result.error;
  setStoredStorageBackend('legacy');
  // The address names the engine too: it decides the next load even where
  // the choice could not be stored. Replacing keeps Back from returning to a
  // page still on the new engine.
  const address = new URL(window.location.href);
  address.searchParams.set(STORAGE_BACKEND_URL_PARAM, 'legacy');
  window.location.replace(address);
  return null;
}

export function describePreviousStorageError(
  error: PreviousStorageError,
): string {
  return error === 'budget-in-use'
    ? i18n.t('Close Actual in your other tabs first, then try again.')
    : i18n.t(
        'Switching back failed. Actual is still using the new storage engine.',
      );
}

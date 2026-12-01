// Dialogs that non-React code (sync events, budget loading) needs to open,
// like desktop-client's pushModal. <GlobalDialogs /> renders the current one.
import { useSyncExternalStore } from 'react';

export type GlobalDialog =
  | {
      name: 'fix-encryption-key';
      cloudFileId?: string;
      hasExistingKey: boolean;
      onSuccess?: () => void;
    }
  | { name: 'create-encryption-key' }
  | { name: 'out-of-sync-migrations' }
  | {
      name: 'storage-migration-failed';
      budgetId: string;
      message: string;
      canKeepPreviousStorage: boolean | null;
    }
  | { name: 'load-backup'; budgetId: string };

let current: GlobalDialog | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach(l => l());
}

export function openGlobalDialog(dialog: GlobalDialog) {
  current = dialog;
  emit();
}

export function closeGlobalDialog() {
  current = null;
  emit();
}

export function useGlobalDialog() {
  return useSyncExternalStore(
    cb => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
  );
}

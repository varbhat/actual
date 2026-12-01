// Sync status from loot-core's `sync-event` pushes, plus Actual's sync
// error notifications (out of sync → Repair / Reset sync, unregistered file…).
import { useSyncExternalStore } from 'react';

import { toast } from '#components/ui/Toast';

import { listen, send } from './backend';
import { revertToServerVersion } from './budgetOpen';
import { openGlobalDialog } from './globalDialogs';
import { i18n } from './i18n';

export type SyncState = {
  status: 'idle' | 'syncing' | 'ok' | 'error' | 'offline' | 'unauthorized';
  at?: number;
};

let state: SyncState = { status: 'idle' };
const listeners = new Set<() => void>();
const set = (s: SyncState) => {
  state = s;
  listeners.forEach(l => l());
};

export function useSyncState() {
  return useSyncExternalStore(
    cb => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

export async function syncNow() {
  set({ ...state, status: 'syncing' });
  await send('sync');
}

let repaired = false;

function notifyError(subtype: string | undefined, meta: unknown) {
  const t = i18n.t.bind(i18n);
  const resetSync = {
    label: t('Reset sync'),
    run: () => void send('sync-reset').then(() => syncNow()),
  };
  const resetKey = {
    label: t('Reset key'),
    run: () => openGlobalDialog({ name: 'create-encryption-key' }),
  };
  switch (subtype) {
    case 'out-of-sync':
      if (repaired) {
        return toast(
          t(
            'We were unable to repair your sync state, sorry! You need to reset your sync state.',
          ),
          {
            title: t('Your data is still out of sync'),
            tone: 'error',
            sticky: true,
            id: 'reset-sync',
            action: resetSync,
          },
        );
      }
      return toast(
        t(
          'There was a problem syncing your data. We can try to repair your sync state to fix it.',
        ),
        {
          title: t('Your data is out of sync'),
          tone: 'warning',
          sticky: true,
          id: 'repair-sync',
          action: {
            label: t('Repair'),
            run: () => {
              repaired = true;
              void send('sync-repair').then(() => syncNow());
            },
          },
        },
      );
    case 'file-old-version':
      return toast(
        t(
          'The internal syncing format has changed and you need to reset sync. This uploads data from this device and reverts all other devices.',
        ),
        {
          title: t('Actual has updated the syncing format'),
          sticky: true,
          id: 'old-file',
          tone: 'warning',
          action: resetSync,
        },
      );
    case 'file-key-mismatch':
      return toast(
        t(
          'Something went wrong when registering your encryption key id. You need to recreate your key.',
        ),
        {
          title: t('Your encryption key needs to be reset'),
          sticky: true,
          id: 'invalid-key-state',
          tone: 'error',
          action: resetKey,
        },
      );
    case 'file-not-found':
      return toast(
        t(
          'You need to register it to take advantage of syncing which allows you to use it across devices and never worry about losing your data.',
        ),
        {
          title: t('This file is not a cloud file'),
          tone: 'warning',
          sticky: true,
          id: 'register-file',
          action: {
            label: t('Register'),
            run: () => void send('upload-budget').then(() => syncNow()),
          },
        },
      );
    case 'file-needs-upload':
      return toast(
        t(
          'Something went wrong when creating this cloud file. You need to upload this file to fix it.',
        ),
        {
          title: t('File needs upload'),
          tone: 'error',
          sticky: true,
          id: 'upload-file',
          action: { label: t('Upload'), run: resetSync.run },
        },
      );
    case 'file-has-reset':
    case 'file-has-new-key':
      // The server's copy no longer matches this one: take the server's
      // (Revert), or make this one the latest from Settings → Reset sync.
      return toast(
        t(
          'You need to revert it to continue syncing. Any unsynced data will be lost. If you like, you can instead reset sync in Settings to upload this file as the latest version.',
        ),
        {
          title: t('Syncing has been reset on this cloud file'),
          sticky: true,
          id: 'needs-revert',
          tone: 'error',
          action: {
            label: t('Revert'),
            run: () => void revertToServerVersion(),
          },
        },
      );
    case 'encrypt-failure':
    case 'decrypt-failure':
      if (
        meta &&
        typeof meta === 'object' &&
        'isMissingKey' in meta &&
        meta.isMissingKey
      ) {
        return toast(
          t(
            'Unable to encrypt your data because you are missing the key. Create your key to sync your data.',
          ),
          {
            title: t('Missing encryption key'),
            sticky: true,
            id: 'encrypt-failure-missing',
            tone: 'error',
            action: {
              label: t('Create key'),
              run: () =>
                openGlobalDialog({
                  name: 'fix-encryption-key',
                  hasExistingKey: false,
                  onSuccess: () => void syncNow(),
                }),
            },
          },
        );
      }
      return toast(
        t(
          'Unable to encrypt your data. You have the correct key so this is likely an internal failure. To fix this, reset your sync data with a new key.',
        ),
        {
          sticky: true,
          id: 'encrypt-failure',
          tone: 'error',
          action: resetKey,
        },
      );
    case 'invalid-schema':
      return toast(
        t(
          "We couldn't apply changes from the server. This probably means you need to update the app to support the latest database.",
        ),
        { title: t('Update required'), tone: 'warning', id: 'invalid-schema' },
      );
    case 'apply-failure':
      return toast(
        t(
          "We couldn't apply that change to the database. Please report this as a bug by opening a GitHub issue.",
        ),
        { tone: 'error', id: 'apply-failure' },
      );
    case 'clock-drift':
      return toast(
        t(
          'Failed to sync because your device time differs too much from the server. Please check your device time settings and ensure they are correct.',
        ),
        {
          title: t('Time sync issue'),
          tone: 'warning',
          sticky: true,
          id: 'clock-drift',
        },
      );
    case 'network':
      return; // shown as "offline" in the sync button
    default:
      return toast(
        t('Syncing failed: {{reason}}', {
          reason:
            subtype ??
            String(
              (meta as { reason?: string } | undefined)?.reason ?? 'unknown',
            ),
        }),
        { tone: 'error', id: 'sync-error' },
      );
  }
}

/** Call once at startup. */
export function wireSyncState() {
  return listen(
    'sync-event',
    (event: { type: string; subtype?: string; meta?: unknown }) => {
      if (event.type === 'start') {
        set({ ...state, status: 'syncing' });
      } else if (event.type === 'success') {
        set({ status: 'ok', at: Date.now() });
        if (repaired) {
          repaired = false;
          toast(i18n.t('Happy budgeting!'), {
            title: i18n.t('Syncing has been fixed!'),
            tone: 'success',
          });
        }
      } else if (event.type === 'unauthorized') {
        set({ status: 'unauthorized' });
        toast(
          i18n.t(
            'You have been logged out of the sync server. Sign in again from the file list to keep syncing.',
          ),
          {
            title: i18n.t('Unable to authenticate'),
            sticky: true,
            id: 'unauthorized',
            tone: 'warning',
          },
        );
      } else if (event.type === 'error') {
        set({
          status: event.subtype === 'network' ? 'offline' : 'error',
          at: Date.now(),
        });
        notifyError(event.subtype, event.meta);
      }
    },
  );
}

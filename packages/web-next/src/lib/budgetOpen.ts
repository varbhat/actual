// Opening and downloading budget files with desktop-client's error handling
// (budgetfilesSlice: loadBudget / downloadBudget / closeAndDownloadBudget):
// encryption password prompt, out-of-date app, failed storage move, backups.
import { toast } from '#components/ui/Toast';

import { send } from './backend';
import { getDownloadError, getLoadError } from './budgetErrors';
import { openGlobalDialog } from './globalDialogs';
import { i18n } from './i18n';
import { setLoadingText } from './loading';

const t = i18n.t.bind(i18n);

/** Opens a local budget. Resolves whether it opened; failures are reported. */
export async function loadBudgetFile(id: string): Promise<boolean> {
  setLoadingText(t('Loading...'));
  try {
    const result = await send('load-budget', { id });
    const { error } = result;
    if (!error) return true;
    const budgetName = 'budgetName' in result ? result.budgetName : undefined;
    const message = getLoadError(error, budgetName ?? id);
    if (error === 'storage-migration-failed') {
      openGlobalDialog({
        name: 'storage-migration-failed',
        budgetId: id,
        message,
        canKeepPreviousStorage:
          'canKeepPreviousStorage' in result
            ? (result.canKeepPreviousStorage ?? null)
            : null,
      });
    } else if (error === 'out-of-sync-migrations') {
      openGlobalDialog({ name: 'out-of-sync-migrations' });
    } else if (error === 'out-of-sync-data') {
      toast(`${message} ${t('Make sure the app is up-to-date.')}`, {
        tone: 'error',
        sticky: true,
        id: 'load-error',
        action: {
          label: t('Load backup'),
          run: () => openGlobalDialog({ name: 'load-backup', budgetId: id }),
        },
      });
    } else {
      toast(message, { tone: 'error', sticky: true, id: 'load-error' });
    }
    return false;
  } finally {
    setLoadingText(null);
  }
}

/**
 * Downloads a budget from the server and opens it. With `localId`, the local
 * copy is replaced. Asks for the encryption password when needed and retries
 * (then calls `onOpened`). Resolves the local id, or null.
 */
export async function downloadBudgetFile(
  cloudFileId: string,
  {
    localId,
    onOpened,
  }: { localId?: string; onOpened?: (id: string) => void } = {},
): Promise<string | null> {
  setLoadingText(t('Downloading...'));
  const { id, error } = await send('download-budget', {
    cloudFileId,
    localId,
  }).finally(() => setLoadingText(null));
  if (error) {
    if (error.reason === 'decrypt-failure') {
      const meta = error.meta;
      openGlobalDialog({
        name: 'fix-encryption-key',
        cloudFileId,
        hasExistingKey: Boolean(
          meta &&
          typeof meta === 'object' &&
          'isMissingKey' in meta &&
          meta.isMissingKey,
        ),
        onSuccess: () =>
          void downloadBudgetFile(cloudFileId, { localId, onOpened }),
      });
    } else if (error.reason === 'file-exists') {
      // Files moved around outside Actual: the download replaces it.
      return downloadBudgetFile(cloudFileId, {
        localId:
          error.meta &&
          typeof error.meta === 'object' &&
          'id' in error.meta &&
          typeof error.meta.id === 'string'
            ? error.meta.id
            : localId,
        onOpened,
      });
    } else {
      toast(getDownloadError(error.reason, error.meta), {
        tone: 'error',
        sticky: true,
        id: 'download-error',
      });
    }
    return null;
  }
  if (!id) return null;
  const opened = await loadBudgetFile(id);
  if (!opened) return null;
  onOpened?.(id);
  return id;
}

/**
 * The "Revert" action of the "sync was reset" notification: replaces this
 * device's copy with the server's, then restarts the app on it.
 */
export async function revertToServerVersion() {
  const prefs = await send('load-prefs');
  if (!prefs?.cloudFileId) return;
  const cloudFileId = prefs.cloudFileId;
  const localId = prefs.id;
  await send('close-budget');
  // A fresh start drops every cached query of the replaced copy.
  await downloadBudgetFile(cloudFileId, {
    localId,
    onOpened: () => window.location.assign('/'),
  });
}

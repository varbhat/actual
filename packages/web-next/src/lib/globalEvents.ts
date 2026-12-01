// Backend and browser events that concern the whole app, as in
// desktop-client's global-events.ts: storage failures, server errors, and
// keeping the browser storage flushed and released at the right moments.
import {
  releaseBackendStorage,
  STORAGE_BACKEND_KEY,
} from '@actual-app/core/platform/client/browser-preload';
import type { ServerEvents } from '@actual-app/core/types/server-events';

import { toast } from '#components/ui/Toast';

import { listen, send } from './backend';
import { i18n } from './i18n';
import { getLoadingText, setLoadingText } from './loading';

/** Call once at startup. Returns the remover. */
export function wireGlobalEvents(): () => void {
  const t = i18n.t.bind(i18n);
  const removers: Array<() => void> = [];

  removers.push(
    listen('server-error', () => {
      toast(
        t(
          'Something internally went wrong. You may want to restart the app if anything looks wrong. Please report this as a new issue on GitHub.',
        ),
        { tone: 'error', id: 'server-error' },
      );
    }),
  );

  removers.push(
    listen('fallback-write-error', () => {
      toast(
        t(
          'This browser only supports using the app in one tab at a time, and another tab has opened the app. No changes will be saved from this tab; please close it and continue working in the other one.',
        ),
        {
          title: t('Unable to save changes'),
          tone: 'error',
          sticky: true,
          id: 'fallback-write-error',
        },
      );
    }),
  );

  // From here on the latest changes may only be in the backend's memory.
  let hasUnsavedChanges = false;
  removers.push(
    listen('storage-write-failed', () => {
      hasUnsavedChanges = true;
      toast(
        t(
          'Your latest changes could not be stored in this browser, which may be out of space. They are kept in memory for now: free up space, or export your budget before closing this tab.',
        ),
        {
          title: t('Unable to save changes'),
          tone: 'error',
          sticky: true,
          id: 'storage-write-failed',
        },
      );
    }),
  );

  removers.push(
    listen('storage-lost', () => {
      toast(
        t(
          'This browser has discarded the data Actual keeps on this device, which can happen in private windows. Changes can no longer be saved in this tab. Reload the page; a budget on a sync server can then be downloaded again.',
        ),
        {
          title: t('Local data was discarded'),
          tone: 'error',
          sticky: true,
          id: 'storage-lost',
        },
      );
    }),
  );

  removers.push(
    listen('indexeddb-quota-error', () => {
      toast(
        t(
          'We hit a limit on the local storage available. Edits may not be saved. Please get in touch https://actualbudget.org/contact/ so we can help debug this.',
        ),
        { tone: 'error', sticky: true, id: 'indexeddb-quota-error' },
      );
    }),
  );

  removers.push(
    listen('api-fetch-redirected', () => {
      window.location.reload();
    }),
  );

  // Progress while a budget moves into the new browser storage, shown on
  // the loading screen when one is up (a move the worker starts by itself
  // has none and must not leave one behind).
  removers.push(
    listen('storage-migration', ({ phase, percent }) => {
      if (getLoadingText() == null) return;
      setLoadingText(
        phase === 'copy'
          ? t('Moving your budget to the new storage... {{percent}}%', {
              percent: Math.round(percent ?? 0),
            })
          : phase === 'verify'
            ? t('Checking the moved budget...')
            : phase === 'cleanup'
              ? t('Cleaning up the old storage...')
              : t('Loading...'),
      );
    }),
  );

  // Budget import stages, on the loading screen while an import runs.
  removers.push(
    listen('import-progress', progress => {
      if (getLoadingText() == null) return;
      setLoadingText(describeImportStep(progress));
    }),
  );

  // The IndexedDB fallback persists lazily: flush when the tab is hidden.
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') {
      send('storage-flush').catch(() => {
        // No backend to flush, or it is already gone
      });
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  removers.push(() =>
    document.removeEventListener('visibilitychange', onVisibility),
  );

  // A leaving page gives its budget up (WebKit keeps a cached page's worker
  // locks otherwise); restored from the back/forward cache, it relaunches.
  const onPageHide = () => releaseBackendStorage();
  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted) window.location.reload();
  };
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('pageshow', onPageShow);
  removers.push(() => {
    window.removeEventListener('pagehide', onPageHide);
    window.removeEventListener('pageshow', onPageShow);
  });

  // The storage engine is one choice per origin: when another tab changes
  // it, follow — unless changes are only in memory, which are saved first.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_BACKEND_KEY) return;
    if (!hasUnsavedChanges) {
      window.location.reload();
      return;
    }
    void send('storage-flush', undefined, { catchErrors: true }).then(
      ({ error }) => {
        if (!error) window.location.reload();
      },
    );
  };
  window.addEventListener('storage', onStorage);
  removers.push(() => window.removeEventListener('storage', onStorage));

  return () => removers.forEach(remove => remove());
}

function describeImportStep({
  step,
  current,
  total,
  overallCurrent,
  overallTotal,
  batch,
}: ServerEvents['import-progress']): string {
  const t = i18n.t.bind(i18n);
  const progress = total > 0 ? ` (${current}/${total})` : '';
  const percent = overallTotal
    ? ` · ${Math.round((overallCurrent / overallTotal) * 100)}%`
    : '';
  const text = (() => {
    switch (step) {
      case 'accounts':
        return t('Importing accounts{{progress}}...', { progress });
      case 'categories':
        return t('Importing categories{{progress}}...', { progress });
      case 'payees':
        return t('Importing payees{{progress}}...', { progress });
      case 'payee-locations':
        return t('Importing payee locations{{progress}}...', { progress });
      case 'tags':
        return t('Importing tags{{progress}}...', { progress });
      case 'transactions':
        return batch
          ? t(
              'Imported {{count}} transactions for {{account}}{{progress}}...',
              { count: batch.amount, account: batch.account, progress },
            )
          : t('Importing transactions{{progress}}...', { progress });
      case 'scheduled-transactions':
        return t('Importing scheduled transactions{{progress}}...', {
          progress,
        });
      case 'budgets':
        return t('Importing monthly budgets{{progress}}...', { progress });
      default:
        return t('Setting up...');
    }
  })();
  return text + percent;
}

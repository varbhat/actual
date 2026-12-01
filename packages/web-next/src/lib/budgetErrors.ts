// User-facing messages for loot-core's budget file errors, matching
// desktop-client's util/error.ts.
import { i18n } from './i18n';

const t = i18n.t.bind(i18n);

/** Why `load-budget` failed, naming the budget the user knows. */
export function getLoadError(error: string, name: string): string {
  switch (error) {
    case 'out-of-sync-migrations':
    case 'out-of-sync-data':
      return t('This budget cannot be loaded with this version of the app.');
    case 'budget-not-found':
      return t(
        'Budget "{{id}}" not found. Check the ID of your budget in the Advanced section of the settings page.',
        { id: name },
      );
    case 'clock-drift':
      return t(
        'Failed to sync because your device time differs too much from the server. Please check your device time settings and ensure they are correct.',
      );
    case 'budget-in-use':
      return t(
        'Budget "{{id}}" is already open in another tab or window of this browser. Close it there and try again.',
        { id: name },
      );
    case 'storage-migration-failed':
      return t(
        'Moving budget "{{id}}" to the new browser storage failed. Nothing was deleted; open the budget again to retry.',
        { id: name },
      );
    case 'storage-unavailable':
      return t(
        'Budget "{{id}}" is in storage this browser cannot reach right now. Nothing was deleted; reload the page and try again.',
        { id: name },
      );
    case 'storage-lost':
      return t(
        'This browser no longer has the local copy of budget "{{id}}". Browsers can discard it, mostly in private windows. If the budget is on a sync server, delete this copy and download it again; otherwise restore it from a backup.',
        { id: name },
      );
    default:
      return t('We had an unknown problem opening "{{id}}".', { id: name });
  }
}

/** Why `download-budget` failed. */
export function getDownloadError(reason: string, meta?: unknown): string {
  switch (reason) {
    case 'network':
    case 'download-failure':
      return t('Downloading the file failed. Check your network connection.');
    case 'not-zip-file':
    case 'invalid-zip-file':
    case 'invalid-meta-file':
      return t(
        'Downloaded file is invalid, sorry! Visit https://actualbudget.org/contact/ for support.',
      );
    case 'mismatched-cloud-file':
      return t(
        'The selected local budget does not match this cloud file. It has not been replaced.',
      );
    case 'zip-too-large':
      return t(
        'This file is too large to import, sorry! Visit https://actualbudget.org/contact/ for support.',
      );
    case 'out-of-sync-migrations':
      return t(
        'This budget cannot be loaded with this version of the app. Make sure the app is up-to-date.',
      );
    case 'clock-drift':
      return t(
        'Failed to download the budget because your device time differs too much from the server. Please check your device time settings and ensure they are correct.',
      );
    default: {
      const info =
        meta && typeof meta === 'object' && 'fileId' in meta && meta.fileId
          ? `, fileId: ${String(meta.fileId)}`
          : '';
      return t(
        'Something went wrong trying to download that file, sorry! Visit https://actualbudget.org/contact/ for support. reason: {{reason}}{{info}}',
        { reason, info },
      );
    }
  }
}

/** Why `key-test` rejected a password. */
export function getTestKeyError(reason: string): string {
  switch (reason) {
    case 'network':
      return t(
        'Unable to connect to the server. We need to access the server to get some information about your keys.',
      );
    case 'old-key-style':
      return t(
        'This file is encrypted with an old unsupported key style. Recreate the key on a device where the file is available, or use an older version of Actual to download it.',
      );
    case 'decrypt-failure':
      return t('Unable to decrypt file with this password. Please try again.');
    default:
      return t(
        'Something went wrong trying to create a key, sorry! Visit https://actualbudget.org/contact/ for support.',
      );
  }
}

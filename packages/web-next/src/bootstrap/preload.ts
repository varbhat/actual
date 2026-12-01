// Starts the unchanged loot-core backend in a worker and installs the
// `global.Actual` platform shim that loot-core expects in a browser.
// Mirrors packages/desktop-client/src/browser-preload.js (minus PWA).
import '@actual-app/core/typings/window';
import {
  resolveStorageBackend,
  startBrowserBackend,
} from '@actual-app/core/platform/client/browser-preload';
import { send } from '@actual-app/core/platform/client/connection';
import * as Platform from '@actual-app/core/shared/platform';

import SharedBrowserServerWorker from './shared-browser-server.ts?sharedworker';

const IS_DEV = import.meta.env.DEV;
const ACTUAL_VERSION = '0.0.1-next';

const worker = startBrowserBackend({
  backendWorkerUrl: new URL('./browser-server.js', import.meta.url),
  initPayload: {
    version: ACTUAL_VERSION,
    isDev: IS_DEV,
    publicUrl: import.meta.env.BASE_URL.slice(0, -1),
    hash: import.meta.env.REACT_APP_BACKEND_WORKER_HASH,
    storageBackend: resolveStorageBackend(),
  },
  createSharedWorker: () =>
    new SharedBrowserServerWorker({ name: 'actual-backend' }),
  forceDirectWorker:
    Platform.isPlaywright || Platform.isIOS || Platform.isAndroid,
});

void navigator.storage?.persist?.();

function openFileDialog({
  filters = [],
}: {
  filters?: { name: string; extensions: string[] }[];
}): Promise<string[]> {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    const filter = filters.find(f => f.extensions);
    if (filter) {
      input.accept = filter.extensions
        .map(ext => (ext.startsWith('.') ? ext : `.${ext}`).toLowerCase())
        .join(',');
    }
    input.style.display = 'none';
    input.onchange = () => {
      const file = input.files?.[0];
      input.remove();
      if (!file) return resolve([]);
      const filename = file.name.replace(/.*(\.[^.]*)/, 'file$1');
      void file.arrayBuffer().then(async contents => {
        await send('upload-file-web', { filename, contents });
        resolve([`/uploads/${filename}`]);
      });
    };
    document.body.appendChild(input);
    input.click();
  });
}

const noop = () => undefined;

globalThis.Actual = {
  IS_DEV,
  ACTUAL_VERSION,
  logToTerminal: (...args) => console.log(...args),
  relaunch: () => window.location.reload(),
  reload: async () => window.location.reload(),
  restartElectronServer: noop,
  moveBudgetDirectory: async () => undefined,
  setDocumentDir: async () => {
    throw new Error(
      'Changing the data folder is only available in the desktop app',
    );
  },
  applyAppUpdate: async () => window.location.reload(),
  ipcConnect: noop,
  getServerSocket: async () => worker as unknown as Worker,
  setTheme: noop,
  onEventFromMain: noop,
  isUpdateReadyForDownload: () => false,
  waitForUpdateReadyForDownload: () => new Promise<never>(() => undefined),
  startSyncServer: async () => undefined,
  stopSyncServer: async () => undefined,
  isSyncServerRunning: async () => false,
  startOAuthServer: async () => '',
  openFileDialog,
  saveFile: async (contents, filename) => {
    const a = document.createElement('a');
    a.download = filename;
    a.rel = 'noopener';
    a.href = URL.createObjectURL(new Blob([contents as BlobPart]));
    a.dispatchEvent(new MouseEvent('click'));
  },
  openURLInBrowser: url => void window.open(url, '_blank'),
  openInFileManager: noop,
};

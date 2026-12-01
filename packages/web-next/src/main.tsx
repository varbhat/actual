import './bootstrap/preload';
import './lib/i18n';
import './styles/app.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { HeadlessMantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';

import { registerAppServiceWorker } from '#lib/appUpdate';

import { ErrorScreen } from './components/shell/ErrorScreen';
import { connectBackend, send } from './lib/backend';
import { createCollections } from './lib/collections';
import { wireGlobalEvents } from './lib/globalEvents';
import { wireSyncInvalidation } from './lib/sync';
import { wireSyncState } from './lib/syncState';
import { routeTree } from './routeTree.gen';

const queryClient = new QueryClient({
  // The backend is local; there is no network to wait for.
  defaultOptions: {
    queries: { networkMode: 'always', staleTime: Infinity, retry: false },
  },
});
const collections = createCollections(queryClient);

const router = createRouter({
  routeTree,
  context: { queryClient, collections },
  defaultPreload: 'intent',
  defaultPendingMinMs: 0,
  defaultErrorComponent: ErrorScreen,
});

if (import.meta.env.DEV) {
  // Lets the dockerized Playwright checks navigate without a full reload.
  (globalThis as unknown as { __router: typeof router }).__router = router;
  // …and query the backend directly (dev builds only).
  (globalThis as unknown as { __send: typeof send }).__send = send;
}

declare module '@tanstack/react-router' {
  // oxlint-disable-next-line typescript/consistent-type-definitions -- module augmentation requires interface
  interface Register {
    router: typeof router;
  }
}

async function start() {
  await connectBackend();
  wireSyncInvalidation(queryClient);
  wireSyncState();
  wireGlobalEvents();
  registerAppServiceWorker();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {/* Mantine runs headless: behaviour only, all styling is Tailwind. */}
      <HeadlessMantineProvider>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </HeadlessMantineProvider>
    </StrictMode>,
  );
}

void start();

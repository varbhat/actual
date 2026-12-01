import type { ReactNode } from 'react';

// Full-page layout for screens without an open budget (YNAB's account pages:
// a slim top bar and a centred column).
import { Link } from '@tanstack/react-router';

import { GlobalDialogs } from '#components/shell/GlobalDialogs';
import { LoadingOverlay } from '#components/shell/LoadingOverlay';
import { useThemeColor } from '#components/shell/useThemeColor';
import { Toaster } from '#components/ui/Toast';

import { ServerStatus } from './ServerStatus';

export function ManagerShell({
  title,
  children,
  wide = false,
}: {
  title?: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  useThemeColor();
  return (
    <div className="flex min-h-dvh flex-col bg-band">
      <header className="flex h-14 shrink-0 items-center gap-3 bg-shell px-5 text-shell-text">
        <Link to="/budgets" className="flex items-center gap-2 font-bold">
          <span className="grid size-8 place-items-center rounded-lg bg-shell-active">
            A
          </span>
          Actual
        </Link>
        <div className="ml-auto">
          <ServerStatus />
        </div>
      </header>
      <main
        className={
          wide
            ? 'mx-auto w-full max-w-5xl px-6 py-10'
            : 'mx-auto w-full max-w-md px-6 py-12'
        }
      >
        {title && <h1 className="mb-6 text-3xl font-bold">{title}</h1>}
        {children}
      </main>
      <Toaster />
      <GlobalDialogs />
      <LoadingOverlay />
    </div>
  );
}

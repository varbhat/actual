import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';

import { useNavigate, useRouterState } from '@tanstack/react-router';
import { Plus } from 'lucide-react';

import { BottomTabs } from './BottomTabs';

/** Phone layout: page content, a floating "+ Transaction" button, bottom tabs. */
export function MobileShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const path = useRouterState({ select: s => s.location.pathname });
  // YNAB shows "+ Transaction" on the main tabs, but not on More (or the
  // settings it leads to) where it would cover the controls.
  const showFab =
    ['/budget', '/accounts', '/categories', '/reports'].some(p =>
      path.startsWith(p),
    ) || path === '/transactions';
  // YNAB's Edit Plan / Reorder screens have no "+ Transaction" button.
  const editing =
    path.startsWith('/budget/edit') || path.startsWith('/budget/reorder');
  const account = path.match(/^\/accounts\/([^/]+)/)?.[1];
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-band">
      <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {children}
      </main>
      {showFab && !editing && (
        <button
          type="button"
          onClick={() =>
            void navigate({
              to: '/transactions/$transactionId',
              params: { transactionId: 'new' },
              search: account ? { account } : {},
            })
          }
          className="absolute right-4 bottom-[calc(72px+env(safe-area-inset-bottom))] z-20 flex h-12 items-center gap-2 rounded-2xl bg-primary px-4 font-bold text-white shadow-pop"
        >
          <Plus className="size-5" />
          <Trans>Transaction</Trans>
        </button>
      )}
      {/* The full-screen editor (/transactions/<id|new>) has no tabs; the
          Transactions tab itself (/transactions) keeps them. */}
      {!path.startsWith('/transactions/') && <BottomTabs />}
    </div>
  );
}

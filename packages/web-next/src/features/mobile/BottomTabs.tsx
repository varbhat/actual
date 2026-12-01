import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Link, useRouterState } from '@tanstack/react-router';
import { BarChart3, Landmark, Menu, ReceiptText, Wallet } from 'lucide-react';

import { cn } from '#components/ui/cn';

/** YNAB app bottom tab bar: icon in a tinted pill + bold label when active. */
export function BottomTabs() {
  const { t } = useTranslation();
  const path = useRouterState({ select: s => s.location.pathname });
  const tabs: Array<{
    to: string;
    label: string;
    icon: ReactNode;
    match: (p: string) => boolean;
  }> = [
    {
      to: '/budget',
      label: t('Budget'),
      icon: <Wallet className="size-5" />,
      match: p => p.startsWith('/budget') || p.startsWith('/categories'),
    },
    {
      // YNAB's "Spending" tab: every transaction (Actual's all-accounts register).
      to: '/transactions',
      label: t('Transactions'),
      icon: <ReceiptText className="size-5" />,
      match: p => p === '/transactions' || p.startsWith('/transactions/'),
    },
    {
      to: '/accounts',
      label: t('Accounts'),
      icon: <Landmark className="size-5" />,
      match: p => p.startsWith('/accounts'),
    },
    {
      to: '/reports',
      label: t('Reports'),
      icon: <BarChart3 className="size-5" />,
      match: p => p.startsWith('/reports'),
    },
    {
      to: '/more',
      label: t('More'),
      icon: <Menu className="size-5" />,
      match: p =>
        [
          '/more',
          '/settings',
          '/schedules',
          '/payees',
          '/rules',
          '/tags',
          '/bank-sync',
        ].some(x => p.startsWith(x)),
    },
  ];
  return (
    <nav
      aria-label={t('Main')}
      className="grid shrink-0 grid-cols-5 border-t border-line bg-canvas pb-[env(safe-area-inset-bottom)]"
    >
      {tabs.map(tab => {
        const active = tab.match(path);
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className="flex flex-col items-center gap-0.5 py-1.5 text-[11px]"
            aria-current={active ? 'page' : undefined}
          >
            <span
              className={cn(
                'grid h-7 w-14 place-items-center rounded-full',
                active ? 'bg-primary-soft text-primary' : 'text-ink-muted',
              )}
            >
              {tab.icon}
            </span>
            <span className={active ? 'font-bold text-ink' : 'text-ink-muted'}>
              {tab.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

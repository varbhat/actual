import { Trans, useTranslation } from 'react-i18next';

// YNAB Reflect-style underline tab bar, one tab per Actual dashboard page.
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';

import { cn } from '#components/ui/cn';

import { useDashboardActions, useDashboardPages } from './dashboard';

export function DashboardTabs({
  activeId,
  onCreated,
}: {
  activeId?: string;
  onCreated: (id: string) => void;
}) {
  const { t } = useTranslation();
  const { data: pages = [] } = useDashboardPages();
  const actions = useDashboardActions();
  return (
    <nav
      className="scrollbar-thin flex shrink-0 items-end gap-6 overflow-x-auto border-b border-line px-6"
      aria-label={t('Dashboards')}
    >
      {pages.map(p => (
        <Link
          key={p.id}
          to="/reports/$dashboardId"
          params={{ dashboardId: p.id }}
          className={cn(
            'shrink-0 border-b-[3px] pt-4 pb-2.5 text-[15px] whitespace-nowrap transition-colors',
            p.id === activeId
              ? 'border-primary font-semibold text-ink'
              : 'border-transparent text-ink-muted hover:text-ink',
          )}
        >
          {p.name || t('Untitled')}
        </Link>
      ))}
      <button
        type="button"
        onClick={() =>
          actions.createPage.mutate(t('New dashboard'), {
            onSuccess: id => onCreated(id),
          })
        }
        className="mb-2 flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[13px] font-semibold text-primary hover:bg-primary-soft"
      >
        <Plus className="size-4" />
        <Trans>New dashboard</Trans>
      </button>
    </nav>
  );
}

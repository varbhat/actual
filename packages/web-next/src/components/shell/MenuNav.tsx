import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Main nav items from Actual's configurable sidebar menu.
import {
  BarChart3,
  CalendarClock,
  Hash,
  Landmark,
  ListChecks,
  Settings,
  Tags,
  Users,
  Wallet,
} from 'lucide-react';

import { SIDEBAR_PATHS, useSidebarMenu } from '#lib/sidebarMenu';
import type { SidebarItemId } from '#lib/sidebarMenu';

import { NavItem } from './NavItem';
import { RailLink } from './RailLink';
import { useUncategorizedCount } from './useUncategorizedCount';

export function useMenuEntries() {
  const { t } = useTranslation();
  const { items } = useSidebarMenu();
  const meta: Record<
    SidebarItemId,
    { label: string; icon: (cls: string) => ReactNode }
  > = {
    budget: { label: t('Budget'), icon: c => <Wallet className={c} /> },
    reports: { label: t('Reports'), icon: c => <BarChart3 className={c} /> },
    schedules: {
      label: t('Schedules'),
      icon: c => <CalendarClock className={c} />,
    },
    payees: { label: t('Payees'), icon: c => <Users className={c} /> },
    tags: { label: t('Tags'), icon: c => <Hash className={c} /> },
    rules: { label: t('Rules'), icon: c => <ListChecks className={c} /> },
    'bank-sync': {
      label: t('Bank sync'),
      icon: c => <Landmark className={c} />,
    },
  };
  return items
    .filter(i => !i.hidden)
    .map(i => ({ id: i.id, to: SIDEBAR_PATHS[i.id], ...meta[i.id] }));
}

export function MenuNav({ rail = false }: { rail?: boolean }) {
  const { t } = useTranslation();
  const entries = useMenuEntries();
  const uncategorized = useUncategorizedCount();
  if (rail) {
    return (
      <>
        {entries.map(e => (
          <RailLink
            key={e.id}
            to={e.to}
            label={e.label}
            icon={e.icon('size-5')}
          />
        ))}
        <RailLink
          to="/accounts"
          label={t('All accounts')}
          icon={<Landmark className="size-5" />}
        />
        {!!uncategorized && (
          <RailLink
            to="/accounts/uncategorized"
            label={t('Uncategorized ({{count}})', { count: uncategorized })}
            icon={<Tags className="size-5 text-warning" />}
          />
        )}
        <RailLink
          to="/settings"
          label={t('Settings')}
          icon={<Settings className="size-5" />}
        />
      </>
    );
  }
  return (
    <>
      {entries.map(e => (
        <NavItem key={e.id} to={e.to} icon={e.icon('size-[18px]')}>
          {e.label}
        </NavItem>
      ))}
      <NavItem to="/accounts" exact icon={<Landmark className="size-[18px]" />}>
        <Trans>All accounts</Trans>
      </NavItem>
      {/* Only while something still needs a category (desktop has no other
          way into the Uncategorized view). */}
      {!!uncategorized && (
        <NavItem
          to="/accounts/uncategorized"
          icon={<Tags className="size-[18px]" />}
        >
          <span className="flex-1">
            <Trans>Uncategorized</Trans>
          </span>
          <span className="rounded-full bg-underfunded-bg px-2 text-[12px] font-bold text-underfunded-ink tabular-nums">
            {uncategorized}
          </span>
        </NavItem>
      )}
    </>
  );
}

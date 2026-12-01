import { Trans, useTranslation } from 'react-i18next';

import { useNavigate, useRouterState } from '@tanstack/react-router';
import {
  Landmark,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  PinOff,
  Plus,
  Settings,
} from 'lucide-react';

import { cn } from '#components/ui/cn';
import { Tooltip } from '#components/ui/Tooltip';
import { useGlobalPrefs, useSaveGlobalPrefs } from '#lib/prefs';
import { useLocalState } from '#lib/ui-state';

import { BudgetMenu } from './BudgetMenu';
import { HelpMenu } from './HelpMenu';
import { MenuNav } from './MenuNav';
import { NotificationsBell } from './NotificationsBell';
import { SharedArrayBufferWarning } from './SharedArrayBufferWarning';
import { SidebarResizer } from './SidebarResizer';
import { SyncButton } from './SyncButton';
import { AccountTree } from './tree/AccountTree';

export function Sidebar({ onAddAccount }: { onAddAccount: () => void }) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useLocalState('sidebar-collapsed', false);
  const [width, setWidth] = useLocalState('sidebarWidth', 260);
  const floating = !!useGlobalPrefs().floatingSidebar;
  const saveGlobal = useSaveGlobalPrefs();
  const navigate = useNavigate();
  const onSettings = useRouterState({
    select: st => st.location.pathname.startsWith('/settings'),
  });

  if (collapsed) {
    return (
      <nav
        className="flex h-full w-14 shrink-0 flex-col items-center gap-1 bg-shell py-3 text-shell-text"
        aria-label={t('Main')}
      >
        <span className="mb-3 grid size-9 place-items-center rounded-xl bg-shell-active font-bold">
          A
        </span>
        <MenuNav rail />
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="mt-auto rounded-lg p-2 text-shell-muted hover:bg-shell-hover hover:text-shell-text"
          aria-label={t('Expand sidebar')}
        >
          <PanelLeftOpen className="size-5" />
        </button>
      </nav>
    );
  }

  return (
    <nav
      className="relative flex h-full shrink-0 flex-col bg-shell text-shell-text"
      style={{ width }}
      data-tour="sidebar"
      aria-label={t('Main')}
    >
      <SidebarResizer width={width} onResize={setWidth} />
      <div className="space-y-2 px-3 pt-3 pb-2">
        <BudgetMenu />
        <SharedArrayBufferWarning />
      </div>
      <div className="space-y-0.5 px-3">
        <MenuNav />
      </div>

      <div className="scrollbar-thin mt-3 min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <AccountTree />
        <div className="mt-3 space-y-2">
          <button
            type="button"
            onClick={onAddAccount}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-shell-button text-[13px] font-semibold hover:bg-shell-hover"
          >
            <Plus className="size-4" /> <Trans>Add account</Trans>
          </button>
          <button
            type="button"
            onClick={() => void navigate({ to: '/bank-sync' })}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-shell-button text-[13px] font-semibold hover:bg-shell-hover"
          >
            <Landmark className="size-4" /> <Trans>Bank sync</Trans>
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between px-3 pb-3">
        <button
          type="button"
          onClick={() => void navigate({ to: '/settings' })}
          aria-current={onSettings ? 'page' : undefined}
          className={cn(
            'flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-semibold hover:bg-shell-hover hover:text-shell-text',
            onSettings ? 'bg-shell-active text-shell-text' : 'text-shell-muted',
          )}
        >
          <Settings className="size-4" /> <Trans>Settings</Trans>
        </button>
        <span className="ml-auto flex items-center">
          <SyncButton />
          <NotificationsBell />
          <HelpMenu />
        </span>
        <Tooltip label={floating ? t('Pin sidebar') : t('Unpin sidebar')}>
          <button
            type="button"
            onClick={() => saveGlobal.mutate({ floatingSidebar: !floating })}
            className="rounded-lg p-1.5 text-shell-muted hover:bg-shell-hover hover:text-shell-text"
            aria-label={floating ? t('Pin sidebar') : t('Unpin sidebar')}
          >
            {floating ? (
              <Pin className="size-5" />
            ) : (
              <PinOff className="size-5" />
            )}
          </button>
        </Tooltip>
        {!floating && (
          <Tooltip label={t('Collapse sidebar')}>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="rounded-lg p-1.5 text-shell-muted hover:bg-shell-hover hover:text-shell-text"
              aria-label={t('Collapse sidebar')}
            >
              <PanelLeftClose className="size-5" />
            </button>
          </Tooltip>
        )}
      </div>
    </nav>
  );
}

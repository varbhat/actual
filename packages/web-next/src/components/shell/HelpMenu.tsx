import { Trans, useTranslation } from 'react-i18next';

import { useRouterState } from '@tanstack/react-router';
import { CircleHelp } from 'lucide-react';

import { Menu } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';

import { openShortcutsHelp } from './ShortcutsHelp';
import { startTour } from './tourStore';

const DOCS = 'https://actualbudget.org/docs';

function contextualDocs(path: string) {
  if (path.startsWith('/budget')) return `${DOCS}/budgeting/`;
  if (path.startsWith('/reports')) return `${DOCS}/reports/`;
  if (path.startsWith('/schedules')) return `${DOCS}/schedules`;
  if (path.startsWith('/payees')) return `${DOCS}/transactions/payees`;
  if (path.startsWith('/rules')) return `${DOCS}/budgeting/rules/`;
  if (path.startsWith('/bank-sync')) return `${DOCS}/advanced/bank-sync`;
  if (path.startsWith('/settings')) return `${DOCS}/settings/`;
  if (path.startsWith('/accounts')) return `${DOCS}/accounts/`;
  return DOCS;
}

export function HelpMenu() {
  const { t } = useTranslation();
  const path = useRouterState({ select: s => s.location.pathname });
  const open = (url: string) => window.open(url, '_blank', 'noopener');
  return (
    <Menu
      position="top-start"
      width={230}
      target={
        <button
          type="button"
          data-tour="help-menu"
          aria-label={t('Help')}
          title={t('Help')}
          className="rounded-lg p-1.5 text-shell-muted hover:bg-shell-hover hover:text-shell-text"
        >
          <CircleHelp className="size-5" />
        </button>
      }
    >
      <MenuItem onClick={() => open(contextualDocs(path))}>
        <Trans>Documentation</Trans>
      </MenuItem>
      <MenuItem onClick={() => open('https://discord.gg/pRYNYr4W5A')}>
        {t('Community support (Discord)')}
      </MenuItem>
      <MenuItem onClick={startTour}>
        <Trans>Take a tour</Trans>
      </MenuItem>
      <MenuItem shortcut={['?']} onClick={openShortcutsHelp}>
        <Trans>Keyboard shortcuts</Trans>
      </MenuItem>
      <MenuItem onClick={() => open(`${DOCS}/experimental/goal-templates`)}>
        <Trans>Goal templates</Trans>
      </MenuItem>
    </Menu>
  );
}

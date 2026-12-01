import { Trans, useTranslation } from 'react-i18next';

// Actual's command bar (Ctrl/Cmd+K) on Mantine Spotlight: fuzzy jump to
// pages, accounts, dashboards and custom reports.
import { createSpotlight, Spotlight } from '@mantine/spotlight';
import type { SpotlightFilterFunction } from '@mantine/spotlight';
import { useNavigate } from '@tanstack/react-router';
import { Search } from 'lucide-react';

import {
  useCustomReports,
  useDashboardPages,
} from '#features/reports/dashboard';
import { useMetadataPrefs } from '#features/settings/useMetadataPrefs';
import { useAccounts } from '#lib/data';

import { filterCommands } from './commandBarFilter';
import type { CommandAction } from './commandBarFilter';
import { openShortcutsHelp } from './ShortcutsHelp';
import { startTour } from './tourStore';

const [store, commandBar] = createSpotlight();

export function setCommandBarOpen(v: boolean) {
  if (v) commandBar.open();
  else commandBar.close();
}

/** Spotlight opens with nothing selected; pre-select the top hit so Enter runs it. */
function selectFirstAction() {
  const { listId } = store.getState();
  const first = listId
    ? document.querySelector(`#${listId} [data-action]`)
    : null;
  if (!first) return;
  first.setAttribute('data-selected', 'true');
  store.updateState(s => ({ ...s, selected: 0 }));
}

// Spotlight hands the filter its own action type; ours are CommandActions.
const filter: SpotlightFilterFunction = (query, actions) =>
  filterCommands(query, actions as CommandAction[]);

export function CommandBar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const prefs = useMetadataPrefs();
  const { data: accounts = [] } = useAccounts();
  const { data: pages = [] } = useDashboardPages();
  const { data: reports = [] } = useCustomReports();
  const go = (to: string, extra?: object) => () =>
    void navigate({ to, ...extra } as never);
  const items: CommandAction[] = [
    ...[
      ['/budget', t('Budget')],
      ['/reports', t('Reports')],
      ['/schedules', t('Schedules')],
      ['/payees', t('Payees')],
      ['/rules', t('Rules')],
      ['/tags', t('Tags')],
      ['/bank-sync', t('Bank sync')],
      ['/settings', t('Settings')],
    ].map(([to, label]) => ({
      id: to,
      group: t('Navigation'),
      label,
      onClick: go(to),
    })),
    {
      id: 'acc-all',
      group: t('Accounts'),
      label: t('All accounts'),
      onClick: go('/accounts'),
    },
    ...(['onbudget', 'offbudget', 'uncategorized'] as const).map(v => ({
      id: `acc-${v}`,
      group: t('Accounts'),
      label:
        v === 'onbudget'
          ? t('On budget accounts')
          : v === 'offbudget'
            ? t('Off budget accounts')
            : t('Uncategorized'),
      onClick: go('/accounts/$accountId', { params: { accountId: v } }),
    })),
    ...accounts
      .filter(a => !a.closed)
      .map(a => ({
        id: a.id,
        group: t('Accounts'),
        label: a.name,
        onClick: go('/accounts/$accountId', { params: { accountId: a.id } }),
      })),
    ...pages.map(p => ({
      id: p.id,
      group: t('Reports'),
      label: p.name,
      onClick: go('/reports/$dashboardId', { params: { dashboardId: p.id } }),
    })),
    ...reports.map(r => ({
      id: r.id,
      group: t('Custom reports'),
      label: r.name,
      onClick: go('/reports/custom', { search: { id: r.id } }),
    })),
    {
      id: 'help-tour',
      group: t('Help'),
      label: t('Take a tour'),
      onClick: startTour,
    },
    {
      id: 'help-keys',
      group: t('Help'),
      label: t('Keyboard shortcuts'),
      onClick: openShortcutsHelp,
    },
  ];
  return (
    <Spotlight
      store={store}
      actions={items}
      filter={filter}
      shortcut="mod + K"
      tagsToIgnore={[]}
      triggerOnContentEditable
      // Enter runs the top hit straight away, as before Spotlight.
      onSpotlightOpen={() => requestAnimationFrame(selectFirstAction)}
      nothingFound={<Trans>No results</Trans>}
      scrollable={false}
      aria-label={t('Command bar')}
      searchProps={{
        leftSection: <Search className="size-5 text-ink-faint" />,
        classNames: {
          wrapper: 'flex items-center gap-2 px-4',
          section: 'flex shrink-0 items-center',
        },
        placeholder: t('Search {{name}}…', { name: prefs.budgetName ?? '' }),
      }}
      scrollAreaProps={{ mah: '50vh', type: 'never' }}
      transitionProps={{ duration: 120, transition: 'pop' }}
      classNames={{
        overlay: 'fixed inset-0 z-[450] bg-scrim',
        inner:
          'pointer-events-none fixed inset-0 z-[451] flex items-start justify-center px-4 pt-[12vh]',
        content:
          'pointer-events-auto w-[min(560px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-line-strong bg-canvas text-ink shadow-dialog outline-none',
        body: 'flex flex-col',
        search: 'h-12 min-w-0 flex-1 bg-transparent text-[15px] outline-none',
        actionsList: 'border-t border-line py-1',
        actionsGroup:
          'flex flex-col before:block before:px-4 before:pt-2 before:pb-1 before:text-[11px] before:font-semibold before:tracking-[0.06em] before:text-ink-muted before:uppercase before:content-(--spotlight-label)',
        action:
          'block w-full px-4 py-2 text-left text-[14px] hover:bg-surface-2 data-[selected]:bg-primary-soft data-[selected]:text-primary',
        empty:
          'border-t border-line px-4 py-6 text-center text-[14px] text-ink-muted',
      }}
    />
  );
}

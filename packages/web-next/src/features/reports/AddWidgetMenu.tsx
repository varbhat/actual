import { Trans, useTranslation } from 'react-i18next';

import { CirclePlus } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Menu, MenuDivider, MenuLabel } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';

import { useCustomReports, useDashboardActions } from './dashboard';
import type { Widget } from './dashboard';

export function AddWidgetMenu({
  pageId,
  onNewCustomReport,
}: {
  pageId: string;
  onNewCustomReport: () => void;
}) {
  const { t } = useTranslation();
  const actions = useDashboardActions();
  const { data: reports = [] } = useCustomReports();
  const add = (type: Widget['type'], meta: unknown = null) =>
    actions.addWidget.mutate({
      type,
      width: 4,
      height: 2,
      meta,
      dashboard_page_id: pageId,
    });
  return (
    <Menu
      position="bottom-end"
      width={240}
      target={
        <Button
          variant="secondary"
          size="sm"
          icon={<CirclePlus className="size-4" />}
        >
          <Trans>Add widget</Trans>
        </Button>
      }
    >
      <MenuItem onClick={onNewCustomReport}>
        <Trans>New custom report</Trans>
      </MenuItem>
      <MenuDivider />
      <MenuItem onClick={() => add('net-worth-card')}>
        <Trans>Net worth graph</Trans>
      </MenuItem>
      <MenuItem onClick={() => add('cash-flow-card')}>
        <Trans>Cash flow graph</Trans>
      </MenuItem>
      <MenuItem onClick={() => add('spending-card')}>
        <Trans>Spending analysis</Trans>
      </MenuItem>
      <MenuItem
        onClick={() =>
          add('summary-card', {
            content: JSON.stringify({
              type: 'sum',
              divisorAllTimeDateRange: false,
              divisorConditions: [],
              divisorConditionsOp: 'and',
            }),
          })
        }
      >
        <Trans>Summary card</Trans>
      </MenuItem>
      <MenuItem onClick={() => add('calendar-card')}>
        <Trans>Calendar card</Trans>
      </MenuItem>
      <MenuItem onClick={() => add('age-of-money-card')}>
        <Trans>Age of money</Trans>
      </MenuItem>
      <MenuItem onClick={() => add('balance-forecast-card')}>
        <Trans>Balance forecast</Trans>
      </MenuItem>
      <MenuItem onClick={() => add('sankey-card')}>
        <Trans>Sankey</Trans>
      </MenuItem>
      <MenuItem onClick={() => add('budget-analysis-card')}>
        <Trans>Budget analysis</Trans>
      </MenuItem>
      <MenuItem
        onClick={() =>
          add('monte-carlo-card', { name: t('Monte Carlo analysis') })
        }
      >
        <Trans>Monte Carlo analysis</Trans>
      </MenuItem>
      <MenuItem
        onClick={() =>
          add('formula-card', {
            name: t('Formula'),
            formula: '=SUM(1, 2, 3)',
            queries: {},
          })
        }
      >
        <Trans>Formula card</Trans>
      </MenuItem>
      <MenuItem onClick={() => add('crossover-card')}>
        <Trans>Crossover point</Trans>
      </MenuItem>
      <MenuItem
        onClick={() =>
          add('markdown-card', {
            content: t(
              '### Text widget\n\nEdit this widget to change the **markdown** content.',
            ),
          })
        }
      >
        <Trans>Text widget</Trans>
      </MenuItem>
      {reports.length > 0 && (
        <>
          <MenuDivider />
          <MenuLabel>
            <Trans>Custom reports</Trans>
          </MenuLabel>
          {reports.map(r => (
            <MenuItem
              key={r.id}
              onClick={() => add('custom-report', { id: r.id })}
            >
              {r.name}
            </MenuItem>
          ))}
        </>
      )}
    </Menu>
  );
}

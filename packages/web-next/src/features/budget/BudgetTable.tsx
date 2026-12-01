import { Trans, useTranslation } from 'react-i18next';

import type { CategoryGroupEntity } from '@actual-app/core/types/models';
import { ChevronDown, ChevronRight } from 'lucide-react';

import { useBudgetType } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';
import { useLocalState } from '#lib/ui-state';

import { matchesBudgetFilter } from './budgetFilter';
import type { BudgetFilter } from './budgetFilter';
import { GroupBlock } from './GroupBlock';
import { IncomeBlock } from './IncomeBlock';

export type BudgetSelection = { type: 'category'; id: string } | null;

type Props = {
  month: string;
  groups: CategoryGroupEntity[];
  data?: BudgetMonth;
  selection: BudgetSelection;
  onSelect: (s: BudgetSelection) => void;
  showHidden: boolean;
  showProgress: boolean;
  filter?: BudgetFilter;
  onClearFilter?: () => void;
};

export function BudgetTable({
  month,
  groups,
  data,
  selection,
  onSelect,
  showHidden,
  showProgress,
  filter = 'all',
  onClearFilter,
}: Props) {
  const { t } = useTranslation();
  const type = useBudgetType();
  const expense = groups.filter(g => !g.is_income && (showHidden || !g.hidden));
  const income = groups.filter(g => g.is_income);
  const [collapsed, setCollapsed] = useLocalState<string[]>(
    'budget-collapsed-groups',
    [],
  );
  const allCollapsed =
    expense.length > 0 && expense.every(g => collapsed.includes(g.id));
  const toggle = (id: string) =>
    setCollapsed(
      collapsed.includes(id)
        ? collapsed.filter(c => c !== id)
        : [...collapsed, id],
    );

  return (
    <div
      data-tour="budget-table"
      role="table"
      aria-label={t('Budget')}
      className="min-w-[640px] text-[14px]"
    >
      <div
        role="row"
        className="sticky top-0 z-10 grid h-9 grid-cols-[minmax(220px,1fr)_130px_130px_150px] items-center border-b border-line bg-canvas pr-4 text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase"
      >
        <div role="columnheader" className="flex items-center gap-1 pl-2">
          <button
            type="button"
            aria-label={
              allCollapsed ? t('Expand all groups') : t('Collapse all groups')
            }
            onClick={() =>
              setCollapsed(allCollapsed ? [] : expense.map(g => g.id))
            }
            className="rounded p-1 hover:bg-surface-2"
          >
            {allCollapsed ? (
              <ChevronRight className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </button>
          <Trans>Category</Trans>
        </div>
        <div role="columnheader" className="text-right">
          <Trans>Budgeted</Trans>
        </div>
        <div role="columnheader" className="text-right">
          <Trans>Spent</Trans>
        </div>
        <div role="columnheader" className="text-right">
          <Trans>Balance</Trans>
        </div>
      </div>

      {expense.map(group => (
        <GroupBlock
          key={group.id}
          group={group}
          month={month}
          data={data}
          collapsed={collapsed.includes(group.id)}
          onToggle={() => toggle(group.id)}
          selection={selection}
          onSelect={onSelect}
          showHidden={showHidden}
          showProgress={showProgress}
          filter={filter}
        />
      ))}

      {filter !== 'all' && (
        <div className="flex items-center gap-2 px-4 py-4 text-[13px] text-ink-muted">
          {expense.some(g =>
            (g.categories ?? []).some(
              c =>
                (showHidden || !c.hidden) &&
                matchesBudgetFilter(filter, data, c.id),
            ),
          )
            ? t('Some categories are hidden by your current view.')
            : t('No categories match this view.')}
          <button
            type="button"
            onClick={onClearFilter}
            className="font-semibold text-primary hover:underline"
          >
            <Trans>View all</Trans>
          </button>
        </div>
      )}

      {filter === 'all' &&
        income.map(group => (
          <IncomeBlock
            key={group.id}
            group={group}
            month={month}
            data={data}
            tracking={type === 'tracking'}
            selection={selection}
            onSelect={onSelect}
            showHidden={showHidden}
          />
        ))}
    </div>
  );
}

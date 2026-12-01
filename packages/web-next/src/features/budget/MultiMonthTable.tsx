import { Trans, useTranslation } from 'react-i18next';

// Several months side by side (Actual's multi-month budget). Each month has
// Budgeted (editable), Spent and Balance; the YNAB inspector is hidden here.
import * as monthUtils from '@actual-app/core/shared/months';
import type { CategoryGroupEntity } from '@actual-app/core/types/models';
import { useQueries } from '@tanstack/react-query';
import { ChevronDown, ChevronUp } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { MoneyPill } from '#components/ui/MoneyPill';
import { budgetMonthQuery, cell, useBudgetType } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';
import { formatMoney, monthLabel } from '#lib/format';
import { useLocalState } from '#lib/ui-state';

import { balanceTone } from './balanceTone';
import { BudgetedCell } from './BudgetedCell';
import {
  ExpandCategoriesButton,
  useCategoryExpandedState,
} from './ExpandCategoriesButton';
import { MonthTotals } from './MonthTotals';

// Fits the ~250px per month that numPossibleMonths allows (desktop's rule).
const COL = 'minmax(86px,1fr) minmax(74px,0.8fr) minmax(88px,1fr)';

export function MultiMonthTable({
  month,
  count,
  groups,
  showHidden,
}: {
  month: string;
  count: number;
  groups: CategoryGroupEntity[];
  showHidden: boolean;
}) {
  const { t } = useTranslation();
  const type = useBudgetType();
  // Per-month summary cards (the old client's month summaries), collapsible.
  const [summaryCollapsed, setSummaryCollapsed] = useLocalState(
    'budget.summaryCollapsed',
    false,
  );
  const monthIds = Array.from({ length: count }, (_, i) =>
    monthUtils.addMonths(month, i),
  );
  const results = useQueries({
    queries: monthIds.map(m => ({
      ...budgetMonthQuery(type, m),
      placeholderData: (prev: BudgetMonth | undefined) => prev,
    })),
  });
  const months = monthIds.map((m, i) => ({ m, data: results[i]?.data }));
  const expanded = useCategoryExpandedState();
  const template = `minmax(${200 + 100 * expanded}px,1.2fr) ${months.map(() => COL).join(' ')}`;
  const money = (data: BudgetMonth | undefined, name: string) => (
    <span className="privacy-blur tabular-nums">
      {formatMoney(data?.get(name) ?? 0)}
    </span>
  );
  const visibleGroups = groups.filter(g => showHidden || !g.hidden);
  return (
    <div className="min-w-[760px] text-[13px]">
      <div
        className="grid border-b border-line bg-surface"
        style={{ gridTemplateColumns: template }}
      >
        <div className="flex items-start px-4 py-2">
          <button
            type="button"
            aria-expanded={!summaryCollapsed}
            onClick={() => setSummaryCollapsed(!summaryCollapsed)}
            className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[12px] font-semibold text-ink-muted hover:bg-surface-2 hover:text-ink"
          >
            {summaryCollapsed ? (
              <ChevronDown className="size-3.5" />
            ) : (
              <ChevronUp className="size-3.5" />
            )}
            {summaryCollapsed ? t('Show summaries') : t('Hide summaries')}
          </button>
        </div>
        {!summaryCollapsed &&
          months.map(({ m, data }) => (
            <section
              key={m}
              aria-label={t('{{month}} summary', { month: monthLabel(m) })}
              className="col-span-3 border-l border-line p-2"
            >
              <div className="rounded-xl bg-card px-3 py-2 shadow-sm">
                <MonthTotals month={m} data={data} />
              </div>
            </section>
          ))}
      </div>
      <div
        className="sticky top-0 z-10 grid border-b border-line bg-canvas"
        style={{ gridTemplateColumns: template }}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-2 text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
          <Trans>Category</Trans>
          <ExpandCategoriesButton />
        </div>
        {months.map(({ m, data }) => (
          <div
            key={m}
            className="col-span-3 border-l border-line px-3 py-2 text-center"
          >
            <div className="font-bold">{monthLabel(m)}</div>
            {type !== 'tracking' && (
              <div
                className={cn(
                  'text-[12px] font-semibold',
                  (data?.get('to-budget') ?? 0) < 0
                    ? 'text-danger'
                    : 'text-ink-muted',
                )}
              >
                <Trans>To Budget</Trans>: {money(data, 'to-budget')}
              </div>
            )}
          </div>
        ))}
      </div>
      {visibleGroups.map(g => (
        <div key={g.id} role="rowgroup">
          <div
            className="grid min-h-9 items-center border-b border-line bg-band font-semibold"
            style={{ gridTemplateColumns: template }}
          >
            <div className="truncate px-4">{g.name}</div>
            {months.map(({ m, data }) => (
              <div key={m} className="contents">
                <div className="border-l border-line pr-2 pl-1 text-right">
                  <span className="privacy-blur">
                    {money(data, cell.groupBudgeted(g.id))}
                  </span>
                </div>
                <div className="px-1 text-right">
                  <span className="privacy-blur">
                    {money(data, cell.groupSpent(g.id))}
                  </span>
                </div>
                <div className="pr-2 text-right">
                  {money(
                    data,
                    g.is_income
                      ? cell.groupSpent(g.id)
                      : cell.groupBalance(g.id),
                  )}
                </div>
              </div>
            ))}
          </div>
          {(g.categories ?? [])
            .filter(c => showHidden || !c.hidden)
            .map(c => (
              <div
                key={c.id}
                role="row"
                className={cn(
                  'grid min-h-10 items-center border-b border-line hover:bg-surface/60',
                  c.hidden && 'opacity-55',
                )}
                style={{ gridTemplateColumns: template }}
              >
                <div className="truncate px-4 pl-8">{c.name}</div>
                {months.map(({ m, data }) => (
                  <div key={m} className="contents">
                    <div className="border-l border-line pr-1">
                      {g.is_income && type !== 'tracking' ? null : (
                        <BudgetedCell
                          month={m}
                          categoryId={c.id}
                          value={data?.get(cell.budgeted(c.id)) ?? 0}
                        />
                      )}
                    </div>
                    <div className="px-1 text-right text-ink-muted">
                      <span className="privacy-blur">
                        {money(data, cell.spent(c.id))}
                      </span>
                    </div>
                    <div className="flex justify-end pr-2">
                      {g.is_income ? (
                        money(data, cell.spent(c.id))
                      ) : (
                        <MoneyPill
                          tone={balanceTone(data, c.id)}
                          amount={data?.get(cell.balance(c.id)) ?? 0}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}

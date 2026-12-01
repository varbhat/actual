import { useQuery } from '@tanstack/react-query';

import { send } from '#lib/backend';
import { useBudgetType } from '#lib/budget';
import { useCategories } from '#lib/data';

import { monthsIn } from './range';
import type { MonthRange } from './range';

export type AnalysisPoint = {
  month: string;
  budgeted: number;
  spent: number;
  balance: number;
};

/**
 * Budgeted vs spent vs balance per month, summed over the expense categories
 * from the budget month sheets (desktop's budget-analysis spreadsheet).
 * Hidden categories, and categories in hidden groups, count only when
 * `showHiddenCategories` is on.
 */
export function useBudgetAnalysis(
  range: MonthRange | null,
  showHiddenCategories = false,
) {
  const type = useBudgetType();
  const { data: cats } = useCategories();
  const hiddenGroups = new Set(
    (cats?.grouped ?? []).filter(g => g.hidden).map(g => g.id),
  );
  const ids = (cats?.list ?? [])
    .filter(
      c =>
        !c.is_income &&
        (showHiddenCategories || !(c.hidden || hiddenGroups.has(c.group))),
    )
    .map(c => c.id);
  return useQuery({
    queryKey: [
      'zero_budgets',
      'reflect_budgets',
      'transactions',
      'categories',
      'report',
      'budget-analysis',
      type,
      range,
      ids,
    ],
    enabled: !!range && !!cats,
    queryFn: async () =>
      Promise.all(
        monthsIn(range!).map(async month => {
          const cells = (await send(
            type === 'tracking'
              ? 'tracking-budget-month'
              : 'envelope-budget-month',
            { month },
          )) as Array<{ name: string; value: unknown }>;
          const values = new Map(
            cells.map(c => [
              c.name.includes('!') ? c.name.split('!')[1] : c.name,
              Number(c.value) || 0,
            ]),
          );
          const sum = (prefix: string) =>
            ids.reduce((s, id) => s + (values.get(`${prefix}-${id}`) ?? 0), 0);
          return {
            month,
            budgeted: sum('budget'),
            spent: sum('sum-amount'),
            balance: sum('leftover'),
          };
        }),
      ) as Promise<AnalysisPoint[]>,
  });
}

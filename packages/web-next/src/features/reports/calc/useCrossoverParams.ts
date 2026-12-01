import type { CrossoverWidget } from '@actual-app/core/types/models';

import { useAccounts, useCategories } from '#lib/data';

import type { CrossoverParams } from './crossover-spreadsheet';

export type CrossoverMeta = NonNullable<CrossoverWidget['meta']>;

/** Widget meta → calculator params, with Actual's defaults. */
export function useCrossoverParams(
  meta: CrossoverMeta | null | undefined,
): Omit<CrossoverParams, 'start' | 'end'> | null {
  const { data: cats } = useCategories();
  const { data: accounts } = useAccounts();
  if (!cats || !accounts) return null;
  return {
    expenseCategoryIds:
      meta?.expenseCategoryIds ??
      cats.list.filter(c => !c.is_income).map(c => c.id),
    incomeAccountIds: meta?.incomeAccountIds ?? accounts.map(a => a.id),
    safeWithdrawalRate: meta?.safeWithdrawalRate ?? 0.04,
    estimatedReturn: meta?.estimatedReturn ?? null,
    expectedContribution: meta?.expectedContribution ?? null,
    projectionType: meta?.projectionType ?? 'hampel',
    expenseAdjustmentFactor: meta?.expenseAdjustmentFactor ?? 1,
  };
}

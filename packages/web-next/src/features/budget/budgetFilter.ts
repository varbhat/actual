import { cell } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';

import { goalInfo } from './goal';

/** YNAB's budget views, mapped to Actual's balances and goals. */
export type BudgetFilter =
  | 'all'
  | 'underfunded'
  | 'overfunded'
  | 'available'
  | 'overspent';

export function matchesBudgetFilter(
  filter: BudgetFilter,
  data: BudgetMonth | undefined,
  categoryId: string,
) {
  if (filter === 'all') return true;
  const balance = data?.get(cell.balance(categoryId)) ?? 0;
  const goal = goalInfo(data, categoryId);
  switch (filter) {
    case 'underfunded':
      return !!goal && goal.diff < 0;
    case 'overfunded':
      return !!goal && goal.diff > 0;
    case 'available':
      return balance > 0;
    case 'overspent':
      return balance < 0;
    default:
      return true;
  }
}

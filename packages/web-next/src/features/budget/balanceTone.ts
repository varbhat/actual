import type { PillTone } from '#components/ui/MoneyPill';
import { cell } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';

import { goalInfo } from './goal';

export function balanceTone(
  data: BudgetMonth | undefined,
  id: string,
): PillTone {
  const balance = data?.get(cell.balance(id)) ?? 0;
  if (balance < 0) return 'overspent';
  const goal = goalInfo(data, id);
  if (goal) return goal.diff < 0 ? 'underfunded' : 'funded';
  return balance > 0 ? 'positive' : 'zero';
}

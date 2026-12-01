import { cell } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';

export function goalInfo(data: BudgetMonth | undefined, id: string) {
  const goal = data?.raw(cell.goal(id)) ?? null;
  const longGoal = data?.raw(cell.longGoal(id)) === 1;
  const budgeted = data?.get(cell.budgeted(id)) ?? 0;
  const balance = data?.get(cell.balance(id)) ?? 0;
  if (goal == null) return null;
  const have = longGoal ? balance : budgeted;
  const diff = have - goal;
  const progress =
    diff >= 0
      ? 100
      : goal > 0
        ? Math.min(99, Math.floor(Math.max(0, have / goal) * 100))
        : 0;
  return { goal, longGoal, have, diff, progress };
}

// Desktop's "Fund goal from To Budget" (envelope BalanceMenu): the monthly
// goal shortfall, capped at what's left to budget. Not for long-term goals.
import { cell } from '#lib/budget';
import type { BudgetMonth, BudgetType } from '#lib/budget';

export function fundGoalAmount(
  type: BudgetType,
  data: BudgetMonth | undefined,
  categoryId: string,
): number {
  if (type !== 'envelope' || !data) return 0;
  const goal = data.raw(cell.goal(categoryId));
  if (goal == null || data.raw(cell.longGoal(categoryId)) === 1) return 0;
  const budgeted = data.get(cell.budgeted(categoryId));
  if (budgeted >= goal) return 0;
  return Math.max(0, Math.min(goal - budgeted, data.get('to-budget')));
}

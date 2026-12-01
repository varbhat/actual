import { cn } from '#components/ui/cn';

import type { goalInfo } from './goal';

export function ProgressBar({
  goal,
  balance,
  spent,
  budgeted,
}: {
  goal: ReturnType<typeof goalInfo>;
  balance: number;
  spent: number;
  budgeted: number;
}) {
  let pct = 0;
  let color = 'bg-progress-funded';
  if (balance < 0) {
    pct = 100;
    color = 'bg-progress-overspent';
  } else if (goal) {
    pct = goal.progress;
    color = goal.diff < 0 ? 'bg-progress-underfunded' : 'bg-progress-funded';
  } else if (budgeted > 0) {
    pct = Math.min(100, Math.round((-spent / budgeted) * 100));
  }
  return (
    <div
      className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-progress-track"
      aria-hidden
    >
      <div
        className={cn('h-full rounded-full', color)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

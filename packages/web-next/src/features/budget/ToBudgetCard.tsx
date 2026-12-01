import { useBudgetType } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';

import { EnvelopeCard } from './EnvelopeCard';
import { SavedCard } from './SavedCard';

export function ToBudgetCard({
  month,
  data,
}: {
  month: string;
  data?: BudgetMonth;
}) {
  const type = useBudgetType();
  return (
    <div data-tour="budget-summary">
      {type === 'tracking' ? (
        <SavedCard data={data} />
      ) : (
        <EnvelopeCard month={month} data={data} />
      )}
    </div>
  );
}

import type { CalendarWidget } from '@actual-app/core/types/models';

import { useDailyTotals, useRange } from '#features/reports/useReportData';

import { MonthCalendar } from './MonthCalendar';
import { MonthTotals } from './MonthTotals';

export function CalendarCard({ meta }: { meta: CalendarWidget['meta'] }) {
  const range = useRange(meta?.timeFrame, 1);
  const { data } = useDailyTotals(range, meta ?? {});
  let income = 0;
  let expense = 0;
  // Totals of the month the card shows, like desktop's month header.
  for (const d of data?.values() ?? []) {
    if (!range || !d.date.startsWith(range.end.slice(0, 7))) continue;
    income += d.income;
    expense += d.expense;
  }
  return (
    <div className="flex h-full flex-col gap-2">
      <MonthTotals income={income} expense={expense} className="pt-2" />
      {range && <MonthCalendar month={range.end} totals={data} compact />}
    </div>
  );
}

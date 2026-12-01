import { useTranslation } from 'react-i18next';

import * as monthUtils from '@actual-app/core/shared/months';

import { cn } from '#components/ui/cn';
import type { DayTotals } from '#features/reports/queries';
import { formatMoney, formatMoneyCompact, monthLabel } from '#lib/format';
import { useSyncedPref } from '#lib/prefs';

import { MonthTotals } from './MonthTotals';

/**
 * One month grid with weekday headers (honouring the first-day-of-week
 * setting). Each day shows short income/expense amounts on a neutral
 * background, with thin green/red bars along the bottom scaled to the
 * month's largest day, so the text stays legible at phone widths.
 */
export function MonthCalendar({
  month,
  totals,
  compact = false,
  selected,
  onSelect,
}: {
  month: string;
  totals: Map<string, DayTotals> | undefined;
  compact?: boolean;
  selected?: string | null;
  onSelect?: (date: string) => void;
}) {
  const { t } = useTranslation();
  const [firstDayPref] = useSyncedPref('firstDayOfWeekIdx');
  const firstDay = Number(firstDayPref ?? 0) || 0;
  const days = monthUtils.dayRangeInclusive(
    monthUtils.firstDayOfMonth(month),
    monthUtils.lastDayOfMonth(month),
  );
  const lead = (new Date(days[0] + 'T00:00').getDay() - firstDay + 7) % 7;
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    // 2023-01-01 was a Sunday.
    monthUtils.format(`2023-01-0${1 + ((i + firstDay) % 7)}`, 'EEEEE'),
  );
  const today = monthUtils.currentDay();
  const monthTotal = { income: 0, expense: 0 };
  for (const day of days) {
    monthTotal.income += totals?.get(day)?.income ?? 0;
    monthTotal.expense += totals?.get(day)?.expense ?? 0;
  }
  const max = Math.max(
    1,
    ...[...(totals?.values() ?? [])].map(d => Math.max(d.income, -d.expense)),
  );
  return (
    <div>
      {!compact && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3">
          <span className="text-[14px] font-bold">
            {monthLabel(month, 'MMMM yyyy')}
          </span>
          <MonthTotals
            income={monthTotal.income}
            expense={monthTotal.expense}
          />
        </div>
      )}
      <div
        className="mb-1 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-ink-muted"
        aria-hidden
      >
        {weekdays.map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: lead }, (_, i) => (
          <div key={`lead-${i}`} />
        ))}
        {days.map(day => {
          const d = totals?.get(day);
          const income = d?.income ?? 0;
          const expense = d?.expense ?? 0;
          return (
            <button
              key={day}
              type="button"
              disabled={!onSelect}
              onClick={onSelect ? () => onSelect(day) : undefined}
              aria-label={
                d
                  ? t('{{day}}: income {{income}}, expenses {{expense}}', {
                      day: monthUtils.format(day, 'MMMM d'),
                      income: formatMoney(income),
                      expense: formatMoney(expense),
                    })
                  : monthUtils.format(day, 'MMMM d')
              }
              aria-pressed={onSelect ? selected === day : undefined}
              className={cn(
                'relative flex min-w-0 flex-col overflow-hidden rounded-md border border-transparent bg-surface text-left leading-tight disabled:cursor-default',
                compact
                  ? 'h-7 px-1 text-[10px]'
                  : 'h-[68px] px-0.5 pt-0.5 text-[11px] sm:px-1',
                onSelect && 'hover:border-line',
                day === today && 'border-primary/50',
                selected === day && 'border-primary bg-primary/10',
              )}
            >
              <span
                className={cn(
                  'font-semibold text-ink-muted',
                  day === today && 'text-primary',
                )}
              >
                {Number(day.slice(8))}
              </span>
              {!compact && (income > 0 || expense < 0) && (
                <span className="mt-auto mb-3.5 block w-full text-[10px] leading-[1.15] font-semibold tracking-tight tabular-nums sm:text-[11px]">
                  {income > 0 && (
                    <span className="block overflow-hidden whitespace-nowrap text-success">
                      <span className="privacy-blur">
                        {formatMoneyCompact(income)}
                      </span>
                    </span>
                  )}
                  {expense < 0 && (
                    <span className="block overflow-hidden whitespace-nowrap text-danger">
                      <span className="privacy-blur">
                        {formatMoneyCompact(expense)}
                      </span>
                    </span>
                  )}
                </span>
              )}
              {/* Size of the day relative to the month's largest. */}
              <span className="absolute inset-x-1 bottom-1 flex flex-col gap-px">
                {income > 0 && (
                  <span
                    className="h-[3px] rounded-full bg-success"
                    style={{ width: `${Math.max(8, (income / max) * 100)}%` }}
                  />
                )}
                {expense < 0 && (
                  <span
                    className="h-[3px] rounded-full bg-danger"
                    style={{ width: `${Math.max(8, (-expense / max) * 100)}%` }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

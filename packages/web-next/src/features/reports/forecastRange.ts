// Balance forecast date window, resolved like desktop-client's
// resolveBalanceForecastRange: a rolling "from today" length for schedule
// forecasts, otherwise the saved time frame (month or day bounds).
import * as monthUtils from '@actual-app/core/shared/months';
import type { BalanceForecastWidget } from '@actual-app/core/types/models';

type Meta = BalanceForecastWidget['meta'];

/** [today, the day before the same date `months` later]. */
export function rangeFromToday(
  months: number,
  today = monthUtils.currentDay(),
): [string, string] {
  const anniversary = monthUtils.addMonths(today, months);
  // Clamp to the month's last day (e.g. Jan 31 + 1 month → Feb 28).
  const day = Math.min(
    Number(today.slice(8)),
    Number(monthUtils.lastDayOfMonth(anniversary).slice(8)),
  );
  const end = `${anniversary}-${String(day).padStart(2, '0')}`;
  return [today, monthUtils.subDays(end, 1)];
}

function isMonth(value: string) {
  return /^\d{4}-\d{2}$/.test(value);
}

export function forecastWindow(meta: Meta, today = monthUtils.currentDay()) {
  const source = meta?.source ?? 'schedules';
  const months =
    source === 'schedules' &&
    meta?.monthsFromToday !== undefined &&
    Number.isInteger(meta.monthsFromToday) &&
    meta.monthsFromToday > 0
      ? meta.monthsFromToday
      : undefined;
  if (months) {
    const [start, end] = rangeFromToday(months, today);
    return { start, end, monthsFromToday: months };
  }
  const current = monthUtils.getMonth(today);
  const start =
    meta?.timeFrame?.start ?? meta?.startDate?.slice(0, 7) ?? current;
  const end =
    meta?.timeFrame?.end ??
    meta?.endDate?.slice(0, 7) ??
    monthUtils.addMonths(current, 11);
  return {
    start: isMonth(start) ? monthUtils.firstDayOfMonth(start) : start,
    end: isMonth(end) ? monthUtils.lastDayOfMonth(end) : end,
    monthsFromToday: undefined,
  };
}

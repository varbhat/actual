// Summary report math, matching desktop-client's summary-spreadsheet.ts.
import * as monthUtils from '@actual-app/core/shared/months';
import type { SummaryContent } from '@actual-app/core/types/models';

import type { MonthRange } from './range';

export type SummaryType = SummaryContent['type'];

export type SummaryResult = {
  /** The shown value: cents, or a percentage for `percentage`. */
  total: number;
  /** The fraction's numerator (cents). */
  dividend: number;
  /** The fraction's denominator: months, years, transactions or cents. */
  divisor: number;
  /** First and last day of the window. */
  start: string;
  end: string;
};

/**
 * Desktop's summary window: from the first day of the start month to the
 * end of the end month, but only up to today when the range ends in the
 * current month (future-dated transactions don't count yet). Day bounds are
 * kept as they are.
 */
export function summaryWindow(
  range: MonthRange,
  today: string = monthUtils.currentDay(),
): { start: string; end: string } {
  const endMonth = range.end.slice(0, 7);
  const start =
    range.start.length === 10
      ? range.start
      : monthUtils.firstDayOfMonth(range.start.slice(0, 7));
  const end =
    range.end.length === 10
      ? range.end
      : endMonth === today.slice(0, 7)
        ? today
        : monthUtils.lastDayOfMonth(endMonth);
  return { start, end };
}

/**
 * Months covered by a window: whole months up to the last one, which counts
 * only the days elapsed (desktop's calculatePerMonth).
 */
export function monthsInWindow(start: string, end: string): number {
  const whole = monthUtils.range(start.slice(0, 7), end.slice(0, 7)).length;
  const dayOfMonth = Number(end.slice(8, 10));
  const daysInMonth = Number(monthUtils.lastDayOfMonth(end).slice(8, 10));
  return whole + dayOfMonth / daysInMonth;
}

/** Years covered by a window (days / 365.25, desktop's calculatePerYear). */
export function yearsInWindow(start: string, end: string): number {
  return (monthUtils.differenceInCalendarDays(end, start) + 1) / 365.25;
}

/** Computes the summary value from the window's sum and transaction count. */
export function summarize(
  type: SummaryType,
  window: { start: string; end: string },
  sum: number,
  count: number,
  /** Percentage only: the divisor's sum. */
  divisorSum = 0,
): SummaryResult {
  const base = { ...window, dividend: sum };
  switch (type) {
    case 'avgPerTransact':
      return { ...base, total: count ? sum / count : 0, divisor: count };
    case 'avgPerMonth': {
      if (!count) return { ...base, total: 0, divisor: 0 };
      const months = monthsInWindow(window.start, window.end);
      return { ...base, total: sum / months, divisor: months };
    }
    case 'avgPerYear': {
      if (!count) return { ...base, total: 0, divisor: 0 };
      const years = yearsInWindow(window.start, window.end);
      return { ...base, total: sum / years, divisor: years };
    }
    case 'percentage':
      return {
        ...base,
        total: divisorSum ? Math.round((sum / divisorSum) * 10000) / 100 : 0,
        divisor: divisorSum,
      };
    default:
      return { ...base, total: sum, divisor: 0 };
  }
}

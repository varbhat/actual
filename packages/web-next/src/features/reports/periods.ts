// Report time buckets (Actual's custom report intervals).
import * as monthUtils from '@actual-app/core/shared/months';

import { monthLabel } from '#lib/format';

import type { MonthRange } from './range';

export type Interval = 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Yearly';
export type Period = { key: string; label: string };

/** First day of a range bound (a month or a day). */
function startDay(value: string) {
  return value.length === 10 ? value : monthUtils.firstDayOfMonth(value);
}

/** Last day of a range bound (a month or a day). */
function endDay(value: string) {
  return value.length === 10 ? value : monthUtils.lastDayOfMonth(value);
}

export function periodsFor(
  range: MonthRange,
  interval: string,
  firstDayOfWeekIdx?: string,
): Period[] {
  const from = startDay(range.start);
  const to = endDay(range.end);
  switch (interval) {
    case 'Daily':
      return monthUtils
        .dayRangeInclusive(from, to)
        .map(d => ({ key: d, label: d.slice(5) }));
    case 'Weekly':
      return monthUtils
        .weekRangeInclusive(from, to, firstDayOfWeekIdx as never)
        .map(w => ({ key: w, label: w.slice(5) }));
    case 'Quarterly':
      return monthUtils.quarterRangeInclusive(from, to).map(q => ({
        key: q,
        label: `Q${monthUtils.getQuarter(q)} ${q.slice(2, 4)}`,
      }));
    case 'Yearly':
      return monthUtils
        .yearRangeInclusive(from, to)
        .map(y => ({ key: y, label: y }));
    default:
      return monthUtils
        .rangeInclusive(from.slice(0, 7), to.slice(0, 7))
        .map(m => ({ key: m, label: monthLabel(m, 'MMM yy') }));
  }
}

/** Maps a query row's period value (month, year or day) to its bucket key. */
export function bucketOf(
  value: string,
  interval: string,
  firstDayOfWeekIdx?: string,
): string {
  if (interval === 'Weekly') {
    return monthUtils.weekFromDate(value, firstDayOfWeekIdx as never);
  }
  if (interval === 'Quarterly') return monthUtils.quarterFromDate(value);
  return String(value);
}

/** First and last day of a bucket, clipped to the report range. */
export function periodBounds(
  key: string,
  interval: string,
  range: MonthRange,
): { start: string; end: string } {
  let start: string;
  let end: string;
  switch (interval) {
    case 'Daily':
      start = key;
      end = key;
      break;
    case 'Weekly':
      start = key;
      end = monthUtils.addDays(key, 6);
      break;
    case 'Quarterly':
      start = monthUtils.firstDayOfMonth(key);
      end = monthUtils.lastDayOfMonth(monthUtils.getQuarterEnd(key));
      break;
    case 'Yearly':
      start = `${key}-01-01`;
      end = `${key}-12-31`;
      break;
    default:
      start = monthUtils.firstDayOfMonth(key);
      end = monthUtils.lastDayOfMonth(key);
  }
  const from = startDay(range.start);
  const to = endDay(range.end);
  return { start: start < from ? from : start, end: end > to ? to : end };
}

/**
 * Cash flow buckets, like desktop's cash flow report: one point per day for
 * ranges up to about three months, per month beyond that. The range is cut
 * at today since future days carry no transactions yet.
 */
export function cashFlowPeriods(
  range: MonthRange,
  today = monthUtils.currentDay(),
): { daily: boolean; start: string; end: string; keys: string[] } {
  const daily =
    monthUtils.differenceInCalendarDays(range.end, range.start) <= 31 * 3;
  const start = startDay(range.start);
  const last = endDay(range.end);
  const end = last > today && start <= today ? today : last;
  return {
    daily,
    start,
    end,
    keys: daily
      ? monthUtils.dayRangeInclusive(start, end)
      : monthUtils.rangeInclusive(start.slice(0, 7), end.slice(0, 7)),
  };
}

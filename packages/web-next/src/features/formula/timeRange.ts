// Ported from desktop-client's reports/reportRanges.ts (only what formula
// queries need), so formula time frames resolve exactly as in Actual.
import * as monthUtils from '@actual-app/core/shared/months';
import type { TimeFrame } from '@actual-app/core/types/models';

export function getFullRange(start: string, end: string) {
  return [start, end, 'full'] as const;
}

export function getLatestRange(offset: number) {
  const end = monthUtils.currentMonth();
  const start = monthUtils.subMonths(end, offset);

  return [start, end, 'sliding-window'] as const;
}

export function asMonthSlidingTimeFrame(
  timeFrame: Partial<TimeFrame>,
): Partial<TimeFrame> {
  const { start, end, mode } = timeFrame;
  if (mode !== 'sliding-window' || !start || !end) {
    return timeFrame;
  }
  return {
    ...timeFrame,
    start: monthUtils.getMonth(start),
    end: monthUtils.getMonth(end),
  };
}

export function calculateTimeRange(
  timeFrame?: Partial<TimeFrame>,
  defaultTimeFrame?: TimeFrame,
  latestTransaction?: string,
) {
  const start =
    timeFrame?.start ??
    defaultTimeFrame?.start ??
    monthUtils.subMonths(monthUtils.currentMonth(), 5);
  const end =
    timeFrame?.end ?? defaultTimeFrame?.end ?? monthUtils.currentMonth();
  const mode = timeFrame?.mode ?? defaultTimeFrame?.mode ?? 'sliding-window';

  if (mode === 'full') {
    const latestTransactionMonth = latestTransaction
      ? monthUtils.monthFromDate(latestTransaction)
      : null;
    const currentMonth = monthUtils.currentMonth();
    const fullEnd =
      latestTransactionMonth &&
      monthUtils.isAfter(latestTransactionMonth, currentMonth)
        ? latestTransactionMonth
        : currentMonth;
    return getFullRange(start, fullEnd);
  }
  if (mode === 'sliding-window') {
    // Day-shaped ranges slide by days: same width, ending today.
    if (
      monthUtils.isValidYearMonthDay(start) &&
      monthUtils.isValidYearMonthDay(end)
    ) {
      const dayOffset = monthUtils.differenceInCalendarDays(end, start);
      const today = monthUtils.currentDay();
      return [
        monthUtils.subDays(today, Math.max(dayOffset, 0)),
        today,
        'sliding-window',
      ] as const;
    }

    const offset = monthUtils.differenceInCalendarMonths(end, start);

    if (start > end) {
      return [
        monthUtils.currentMonth(),
        monthUtils.subMonths(monthUtils.currentMonth(), -offset),
        'sliding-window',
      ] as const;
    }

    return getLatestRange(offset);
  }
  if (mode === 'lastMonth') {
    const lastMonth = monthUtils.subMonths(monthUtils.currentMonth(), 1);
    return [lastMonth, lastMonth, 'lastMonth'] as const;
  }
  if (mode === 'lastYear') {
    return [
      monthUtils.getYearStart(monthUtils.prevYear(monthUtils.currentMonth())),
      monthUtils.getYearEnd(monthUtils.prevYear(monthUtils.currentDate())),
      'lastYear',
    ] as const;
  }
  if (mode === 'yearToDate') {
    return [
      monthUtils.currentYear() + '-01',
      monthUtils.currentMonth(),
      'yearToDate',
    ] as const;
  }
  if (mode === 'priorYearToDate') {
    return [
      monthUtils.getYearStart(monthUtils.prevYear(monthUtils.currentMonth())),
      monthUtils.prevYear(monthUtils.currentDate(), 'yyyy-MM-dd'),
      'priorYearToDate',
    ] as const;
  }
  if (mode === 'currentQuarter') {
    const currentMonth = monthUtils.currentMonth();
    return [
      monthUtils.getQuarterStart(currentMonth),
      monthUtils.getQuarterEnd(currentMonth),
      'currentQuarter',
    ] as const;
  }
  if (mode === 'previousQuarter') {
    const prevQuarterMonth = monthUtils.prevQuarter(monthUtils.currentMonth());
    return [
      monthUtils.getQuarterStart(prevQuarterMonth),
      monthUtils.getQuarterEnd(prevQuarterMonth),
      'previousQuarter',
    ] as const;
  }

  return [start, end, 'static'] as const;
}

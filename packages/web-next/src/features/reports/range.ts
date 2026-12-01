// Report date ranges. Actual stores a TimeFrame on each widget; live modes
// are re-resolved against today, static ones are kept as-is.
import * as monthUtils from '@actual-app/core/shared/months';
import type { TimeFrame } from '@actual-app/core/types/models';

export type MonthRange = { start: string; end: string };

export type RangePreset = {
  id: string;
  months?: number;
  mode: TimeFrame['mode'];
};

export const RANGE_PRESETS: RangePreset[] = [
  { id: 'thisMonth', months: 1, mode: 'sliding-window' },
  { id: 'last3', months: 3, mode: 'sliding-window' },
  { id: 'last6', months: 6, mode: 'sliding-window' },
  { id: 'last12', months: 12, mode: 'sliding-window' },
  { id: 'yearToDate', mode: 'yearToDate' },
  { id: 'lastMonth', mode: 'lastMonth' },
  { id: 'lastYear', mode: 'lastYear' },
  { id: 'priorYearToDate', mode: 'priorYearToDate' },
  { id: 'currentQuarter', mode: 'currentQuarter' },
  { id: 'previousQuarter', mode: 'previousQuarter' },
  { id: 'full', mode: 'full' },
];

export function presetTimeFrame(preset: RangePreset): TimeFrame {
  const end = monthUtils.currentMonth();
  const start = monthUtils.subMonths(end, (preset.months ?? 1) - 1);
  return { start, end, mode: preset.mode };
}

/** Whether a range bound is a day (`yyyy-MM-dd`) rather than a month. */
export function isDayBound(value: string): boolean {
  return monthUtils.isValidYearMonthDay(value);
}

/** Whether a range is picked by day (net worth, cash flow, age of money). */
export function isDayRange(range: MonthRange): boolean {
  return isDayBound(range.start) && isDayBound(range.end);
}

/** First day covered by a range bound. */
export function startDayOf(value: string): string {
  return isDayBound(value) ? value : monthUtils.firstDayOfMonth(value);
}

/** Last day covered by a range bound. */
export function endDayOf(value: string): string {
  return isDayBound(value) ? value : monthUtils.lastDayOfMonth(value);
}

/**
 * The same-length range just before (-1) or after (1) this one: day ranges
 * move by their number of days, month ranges by their number of months.
 */
export function shiftRange(range: MonthRange, dir: 1 | -1): MonthRange {
  if (isDayRange(range)) {
    const days =
      monthUtils.differenceInCalendarDays(range.end, range.start) + 1;
    return {
      start: monthUtils.addDays(range.start, dir * days),
      end: monthUtils.addDays(range.end, dir * days),
    };
  }
  const len = monthUtils.range(range.start, range.end).length + 1;
  return {
    start: monthUtils.addMonths(range.start, dir * len),
    end: monthUtils.addMonths(range.end, dir * len),
  };
}

/** Which preset a time frame corresponds to, if any. */
export function matchPreset(tf: TimeFrame): RangePreset | undefined {
  // Day ranges are always custom.
  if (isDayBound(tf.start) || isDayBound(tf.end)) return undefined;
  if (tf.mode === 'sliding-window') {
    const len = monthUtils.range(tf.start, tf.end).length + 1;
    return RANGE_PRESETS.find(
      p => p.mode === 'sliding-window' && p.months === len,
    );
  }
  return RANGE_PRESETS.find(p => p.mode === tf.mode);
}

export function resolveTimeFrame(
  tf: TimeFrame | undefined,
  earliestMonth: string,
  defaultMonths = 6,
): MonthRange {
  const current = monthUtils.currentMonth();
  if (!tf) {
    return {
      start: monthUtils.subMonths(current, defaultMonths - 1),
      end: current,
    };
  }
  switch (tf.mode) {
    case 'sliding-window': {
      // Day ranges slide by days: same width, ending today (desktop parity).
      if (isDayBound(tf.start) && isDayBound(tf.end)) {
        const days = monthUtils.differenceInCalendarDays(tf.end, tf.start);
        const today = monthUtils.currentDay();
        return {
          start: monthUtils.subDays(today, Math.max(days, 0)),
          end: today,
        };
      }
      const len = monthUtils.range(tf.start, tf.end).length;
      return { start: monthUtils.subMonths(current, len), end: current };
    }
    case 'full':
      return {
        start: earliestMonth < current ? earliestMonth : current,
        end: current,
      };
    case 'yearToDate':
      return { start: monthUtils.getYearStart(current), end: current };
    case 'lastYear': {
      const y = monthUtils.prevYear(current);
      return {
        start: monthUtils.getYearStart(y),
        end: monthUtils.getYearEnd(y),
      };
    }
    case 'priorYearToDate': {
      const y = monthUtils.prevYear(current);
      return { start: monthUtils.getYearStart(y), end: y };
    }
    case 'lastMonth': {
      const m = monthUtils.subMonths(current, 1);
      return { start: m, end: m };
    }
    case 'currentQuarter':
      return {
        start: monthUtils.getQuarterStart(current),
        end: monthUtils.getQuarterEnd(current),
      };
    case 'previousQuarter': {
      const m = monthUtils.prevQuarter(current);
      return {
        start: monthUtils.getQuarterStart(m),
        end: monthUtils.getQuarterEnd(m),
      };
    }
    default:
      return { start: tf.start, end: tf.end };
  }
}

export function monthsIn(range: MonthRange): string[] {
  return monthUtils.rangeInclusive(range.start, range.end);
}

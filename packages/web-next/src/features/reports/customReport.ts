import * as monthUtils from '@actual-app/core/shared/months';
import type {
  CustomReportEntity,
  RuleConditionEntity,
} from '@actual-app/core/types/models';

import type { MonthRange } from './range';

export const DEFAULT_REPORT: CustomReportEntity = {
  id: '',
  name: '',
  startDate: monthUtils.subMonths(monthUtils.currentMonth(), 5) + '-01',
  endDate: monthUtils.currentDay(),
  isDateStatic: false,
  dateRange: 'Last 6 months',
  mode: 'total',
  groupBy: 'Category',
  tagScope: { mode: 'all' },
  interval: 'Monthly',
  balanceType: 'Payment',
  sortBy: 'desc',
  showEmpty: false,
  showOffBudget: false,
  showHiddenCategories: true,
  includeCurrentInterval: true,
  showUncategorized: true,
  trimIntervals: false,
  showTrendLines: false,
  graphType: 'DonutGraph',
  conditions: [],
  conditionsOp: 'and',
};

export type ReportInterval =
  | 'Daily'
  | 'Weekly'
  | 'Monthly'
  | 'Quarterly'
  | 'Yearly';

/**
 * Actual's custom-report live date ranges (desktop ReportOptions.dateRange),
 * with the intervals each one is offered for and whether "Include current
 * interval" applies to it.
 */
export const LIVE_RANGES: Array<{
  key: string;
  intervals: ReportInterval[];
  includeCurrent?: boolean;
}> = [
  { key: 'This week', intervals: ['Daily', 'Weekly'] },
  { key: 'Last week', intervals: ['Daily', 'Weekly'], includeCurrent: true },
  { key: 'This month', intervals: ['Daily', 'Weekly', 'Monthly'] },
  { key: 'Last month', intervals: ['Daily', 'Weekly', 'Monthly'] },
  {
    key: 'Current quarter',
    intervals: ['Daily', 'Weekly', 'Monthly', 'Quarterly'],
  },
  {
    key: 'Previous quarter',
    intervals: ['Daily', 'Weekly', 'Monthly', 'Quarterly'],
  },
  { key: 'Last 30 days', intervals: ['Daily', 'Weekly', 'Monthly'] },
  {
    key: 'Last 3 months',
    intervals: ['Daily', 'Weekly', 'Monthly'],
    includeCurrent: true,
  },
  {
    key: 'Last 6 months',
    intervals: ['Monthly', 'Quarterly'],
    includeCurrent: true,
  },
  {
    key: 'Last 12 months',
    intervals: ['Monthly', 'Quarterly'],
    includeCurrent: true,
  },
  {
    key: 'Year to date',
    intervals: ['Weekly', 'Monthly', 'Quarterly', 'Yearly'],
  },
  { key: 'Last year', intervals: ['Weekly', 'Monthly', 'Quarterly', 'Yearly'] },
  {
    key: 'Prior year to date',
    intervals: ['Weekly', 'Monthly', 'Quarterly', 'Yearly'],
  },
  { key: 'All time', intervals: ['Weekly', 'Monthly', 'Quarterly', 'Yearly'] },
];

/** Range an interval switches to when the current one isn't offered for it. */
export const DEFAULT_RANGE_FOR_INTERVAL: Record<ReportInterval, string> = {
  Daily: 'This month',
  Weekly: 'Last 3 months',
  Monthly: 'Last 6 months',
  Quarterly: 'Last 12 months',
  Yearly: 'Year to date',
};

function toDay(value: string, end = false) {
  if (value.length === 10) return value;
  return end
    ? monthUtils.lastDayOfMonth(value.slice(0, 7))
    : monthUtils.firstDayOfMonth(value.slice(0, 7));
}

function clampStart(earliest: string, start: string, end: string) {
  return start < earliest && earliest <= end ? earliest : start;
}

/**
 * Day bounds of a live range, like desktop-client's getLiveRange.
 * `earliest` is the first transaction day.
 */
export function liveRange(
  key: string,
  includeCurrent: boolean,
  earliest: string,
  firstDayOfWeekIdx?: string,
  today = monthUtils.currentDay(),
): MonthRange {
  const month = today.slice(0, 7);
  const fdow = firstDayOfWeekIdx as never;
  const clamp = (start: string, end: string) => ({
    start: clampStart(earliest, start, end),
    end,
  });
  switch (key) {
    case 'Year to date':
      return clamp(monthUtils.getYearStart(month) + '-01', today);
    case 'Last month': {
      const prev = monthUtils.subMonths(month, 1);
      return clamp(
        monthUtils.firstDayOfMonth(prev),
        monthUtils.lastDayOfMonth(prev),
      );
    }
    case 'Last year': {
      const year = String(Number(month.slice(0, 4)) - 1);
      return clamp(`${year}-01-01`, `${year}-12-31`);
    }
    case 'Prior year to date': {
      const year = String(Number(month.slice(0, 4)) - 1);
      const sameDay = `${year}${today.slice(4)}`;
      // Feb 29 has no prior-year twin.
      const end = monthUtils.isValidYearMonthDay(sameDay)
        ? sameDay
        : monthUtils.lastDayOfMonth(`${year}-02`);
      return clamp(`${year}-01-01`, end);
    }
    case 'Current quarter':
      return clamp(
        monthUtils.getQuarterStart(month) + '-01',
        monthUtils.lastDayOfMonth(monthUtils.getQuarterEnd(month)),
      );
    case 'Previous quarter': {
      const prev = monthUtils.prevQuarter(month);
      return clamp(
        monthUtils.getQuarterStart(prev) + '-01',
        monthUtils.lastDayOfMonth(monthUtils.getQuarterEnd(prev)),
      );
    }
    case 'Last 30 days':
      return clamp(monthUtils.subDays(today, 29), today);
    case 'All time':
      return { start: earliest < today ? earliest : today, end: today };
    case 'This week':
    case 'Last week': {
      const offset = key === 'This week' ? 0 : 1;
      const add = key === 'This week' ? 0 : offset - (includeCurrent ? 0 : 1);
      const week = monthUtils.weekFromDate(today, fdow);
      const start = monthUtils.subWeeks(week, offset);
      return {
        start,
        end: monthUtils.getWeekEnd(monthUtils.addWeeks(start, add), fdow),
      };
    }
    default: {
      // "This month" and "Last N months".
      const n = key === 'This month' ? 0 : Number(/\d+/.exec(key)?.[0] ?? 6);
      const add = key === 'This month' ? 0 : n - (includeCurrent ? 0 : 1);
      const start = monthUtils.subMonths(month, n);
      return {
        start: start + '-01',
        end: monthUtils.lastDayOfMonth(monthUtils.addMonths(start, add)),
      };
    }
  }
}

/** Day bounds the report covers (live ranges are re-resolved against today). */
export function reportRange(
  r: CustomReportEntity,
  earliestMonth: string,
  firstDayOfWeekIdx?: string,
  today = monthUtils.currentDay(),
): MonthRange {
  if (!r.isDateStatic && LIVE_RANGES.some(x => x.key === r.dateRange)) {
    return liveRange(
      r.dateRange,
      r.includeCurrentInterval,
      earliestMonth + '-01',
      firstDayOfWeekIdx,
      today,
    );
  }
  return { start: toDay(r.startDate), end: toDay(r.endDate, true) };
}

export const GRAPH_TYPES = {
  total: ['DonutGraph', 'BarGraph', 'AreaGraph', 'TableGraph'],
  time: ['StackedBarGraph', 'LineGraph', 'TableGraph'],
} as const;

/** Splits each graph offers (desktop disabledList). */
export function splitsFor(mode: string, graphType: string): string[] {
  const all = ['Category', 'Group', 'CategoryGroup', 'Payee', 'Account', 'Tag'];
  if (graphType === 'AreaGraph') return ['Interval'];
  if (mode === 'total' && graphType === 'DonutGraph') return all;
  return all.filter(s => s !== 'CategoryGroup');
}

/** Balance types each graph offers (desktop disabledList). */
export function balanceTypesFor(mode: string, graphType: string): string[] {
  const all = [
    'Payment',
    'Deposit',
    'Net',
    'Net Payment',
    'Net Deposit',
    'Budgeted',
  ];
  if (mode === 'total' && graphType === 'DonutGraph') {
    return all.filter(x => x !== 'Net');
  }
  if (mode === 'time' && graphType === 'TableGraph') {
    return all.filter(x => x !== 'Net Payment' && x !== 'Net Deposit');
  }
  return all;
}

/**
 * Keeps a report's split, type, range and graph consistent after an edit
 * (desktop's disabledList / defaultsList rules).
 */
export function normalizeReport(r: CustomReportEntity): CustomReportEntity {
  const mode = r.mode === 'time' ? 'time' : 'total';
  const graphs: readonly string[] = GRAPH_TYPES[mode];
  const graphType = graphs.includes(r.graphType) ? r.graphType : graphs[0];
  const splits = splitsFor(mode, graphType);
  const groupBy = splits.includes(r.groupBy) ? r.groupBy : splits[0];
  const types = balanceTypesFor(mode, graphType);
  const balanceType = types.includes(r.balanceType) ? r.balanceType : types[0];
  const interval = (r.interval || 'Monthly') as ReportInterval;
  const live = LIVE_RANGES.find(x => x.key === r.dateRange);
  const dateRange =
    !r.isDateStatic && live && !live.intervals.includes(interval)
      ? DEFAULT_RANGE_FOR_INTERVAL[interval]
      : r.dateRange;
  return { ...r, graphType, groupBy, balanceType, dateRange };
}

/** Interval the report's data is bucketed by (totals ignore it, except Area). */
export function reportInterval(r: CustomReportEntity): string {
  return r.mode === 'time' || r.graphType === 'AreaGraph'
    ? r.interval || 'Monthly'
    : 'Monthly';
}

/** Whether the category selector can represent the report's filters. */
export function canSelectCategories(conditions: RuleConditionEntity[]) {
  const cats = conditions.filter(c => c.field === 'category');
  return (
    cats.length <= 1 &&
    cats.every(c => ['is', 'isNot', 'oneOf', 'notOneOf'].includes(c.op)) &&
    !conditions.some(c => c.field === 'category_group')
  );
}

/** Categories the report's category filter lets through (desktop useSelectedCategories). */
export function selectedCategoryIds(
  conditions: RuleConditionEntity[],
  allIds: string[],
): string[] {
  const c = conditions.find(x => x.field === 'category');
  if (!c) return allIds;
  const v = c.value as unknown;
  const list = Array.isArray(v) ? (v as string[]) : [v as string];
  switch (c.op) {
    case 'is':
    case 'oneOf':
      return allIds.filter(id => list.includes(id));
    case 'isNot':
    case 'notOneOf':
      return allIds.filter(id => !list.includes(id));
    default:
      return allIds;
  }
}

/** The report's conditions with the category filter set to `ids`. */
export function withSelectedCategories(
  conditions: RuleConditionEntity[],
  ids: string[],
  allIds: string[],
): RuleConditionEntity[] {
  const rest = conditions.filter(c => c.field !== 'category');
  const existing = conditions.find(c => c.field === 'category');
  if (allIds.every(id => ids.includes(id))) return rest;
  const next =
    existing?.op === 'notOneOf'
      ? { ...existing, value: allIds.filter(id => !ids.includes(id)) }
      : { field: 'category', op: 'oneOf', value: ids, type: 'id' };
  return [...rest, next as RuleConditionEntity];
}

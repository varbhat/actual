import type {
  RuleConditionEntity,
  TimeFrame,
} from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';

import { useSyncedPref } from '#lib/prefs';

import { useEarliestMonth } from './dashboard';
import {
  averageCumulativeSpending,
  breakdown,
  breakdownByMonth,
  cashFlow,
  cumulativeSpending,
  dailyTotals,
  netWorth,
  summaryValue,
} from './queries';
import type { GroupBy } from './queries';
import { resolveTimeFrame } from './range';
import type { MonthRange } from './range';
import type { SummaryType } from './summaryMath';

export type ReportFilter = {
  conditions?: RuleConditionEntity[];
  conditionsOp?: 'and' | 'or';
  /** Custom report tag scope (notes must contain one of these #tags). */
  tagNames?: string[];
};

// Reports read every table that feeds transactions, so they refresh on any sync.
const deps = [
  'transactions',
  'accounts',
  'categories',
  'category_groups',
  'payees',
];

export function useRange(
  timeFrame: TimeFrame | undefined,
  defaultMonths = 6,
): MonthRange | null {
  const { data: earliest } = useEarliestMonth();
  return earliest ? resolveTimeFrame(timeFrame, earliest, defaultMonths) : null;
}

export function useNetWorth(
  range: MonthRange | null,
  f: ReportFilter,
  interval = 'Monthly',
) {
  const [firstDay] = useSyncedPref('firstDayOfWeekIdx');
  return useQuery({
    queryKey: [...deps, 'report', 'net-worth', range, f, interval, firstDay],
    enabled: !!range,
    queryFn: () => netWorth(range!, f, interval, firstDay),
  });
}

export function useCashFlow(range: MonthRange | null, f: ReportFilter) {
  return useQuery({
    queryKey: [...deps, 'report', 'cash-flow', range, f],
    enabled: !!range,
    queryFn: () => cashFlow(range!, f),
  });
}

export function useBreakdown(
  range: MonthRange | null,
  f: ReportFilter,
  groupBy: GroupBy,
  type: 'payment' | 'deposit' | 'net' = 'payment',
  includeOffBudget = false,
) {
  return useQuery({
    queryKey: [
      ...deps,
      'report',
      'breakdown',
      range,
      f,
      groupBy,
      type,
      includeOffBudget,
    ],
    enabled: !!range,
    queryFn: () => breakdown(range!, f, groupBy, type, { includeOffBudget }),
  });
}

export function useBreakdownByMonth(
  range: MonthRange | null,
  f: ReportFilter,
  groupBy: GroupBy,
  includeOffBudget = false,
  interval = 'Monthly',
  sign?: 'payment' | 'deposit',
  enabled = true,
) {
  return useQuery({
    queryKey: [
      ...deps,
      'report',
      'breakdown-month',
      range,
      f,
      groupBy,
      includeOffBudget,
      interval,
      sign,
    ],
    enabled: !!range && enabled,
    queryFn: () =>
      breakdownByMonth(range!, f, groupBy, {
        includeOffBudget,
        interval,
        sign,
      }),
  });
}

export function useCumulativeSpending(month: string, f: ReportFilter) {
  return useQuery({
    queryKey: [...deps, 'report', 'spending', month, f],
    queryFn: () => cumulativeSpending(month, f),
  });
}

export function useDailyTotals(range: MonthRange | null, f: ReportFilter) {
  return useQuery({
    queryKey: [...deps, 'report', 'calendar', range, f],
    enabled: !!range,
    queryFn: () => dailyTotals(range!, f),
  });
}

export function useSummary(
  range: MonthRange | null,
  f: ReportFilter,
  type: SummaryType,
  divisor?: ReportFilter,
  divisorAllTime = false,
) {
  return useQuery({
    queryKey: [
      ...deps,
      'report',
      'summary',
      range,
      f,
      type,
      divisor,
      divisorAllTime,
    ],
    enabled: !!range,
    queryFn: () => summaryValue(range!, f, type, divisor, divisorAllTime),
  });
}

export function useAverageSpending(
  months: string[],
  f: ReportFilter,
  enabled = true,
) {
  return useQuery({
    queryKey: [...deps, 'report', 'spending-avg', months, f],
    enabled: enabled && months.length > 0,
    queryFn: () => averageCumulativeSpending(months, f),
  });
}

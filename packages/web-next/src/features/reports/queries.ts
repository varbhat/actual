// Report data, computed from AQL like desktop-client's report spreadsheets.
import * as monthUtils from '@actual-app/core/shared/months';
import type { RuleConditionEntity } from '@actual-app/core/types/models';

import { q, runQuery, send } from '#lib/backend';

import { bucketOf, cashFlowPeriods, periodsFor } from './periods';
import { endDayOf, startDayOf } from './range';
import type { MonthRange } from './range';
import { summarize, summaryWindow } from './summaryMath';
import type { SummaryResult, SummaryType } from './summaryMath';

export type Conditions = {
  conditions?: RuleConditionEntity[];
  conditionsOp?: 'and' | 'or';
  tagNames?: string[];
};

type Filter = Record<string, unknown>;

async function filterFor({
  conditions = [],
  conditionsOp = 'and',
}: Conditions): Promise<Filter> {
  if (!conditions.length) return {};
  const { filters } = (await send('make-filters-from-conditions', {
    conditions: conditions.filter(
      c => !(c as { customName?: string }).customName,
    ),
  })) as { filters: unknown[] };
  return { [conditionsOp === 'or' ? '$or' : '$and']: filters };
}

function inRange(range: MonthRange): Filter {
  // Custom reports use day bounds; the other reports use whole months.
  if (range.start.length === 10 || range.end.length === 10) {
    const start =
      range.start.length === 10
        ? range.start
        : monthUtils.firstDayOfMonth(range.start);
    const end =
      range.end.length === 10
        ? range.end
        : monthUtils.lastDayOfMonth(range.end);
    return { $and: [{ date: { $gte: start } }, { date: { $lte: end } }] };
  }
  return {
    $and: [
      { date: { $transform: '$month', $gte: range.start } },
      { date: { $transform: '$month', $lte: range.end } },
    ],
  };
}

// ---------- Net worth ----------

export type NetWorthPoint = {
  /** Period key: a month, or a day / week start / year for other intervals. */
  month: string;
  /** Axis label for non-monthly intervals. */
  label?: string;
  assets: number;
  debts: number;
  net: number;
  byAccount: Record<string, number>;
};

/** Balances at the end of each interval (Actual's net worth intervals). */
export async function netWorth(
  requested: MonthRange,
  cond: Conditions,
  interval = 'Monthly',
  firstDayOfWeekIdx?: string,
): Promise<NetWorthPoint[]> {
  const f = await filterFor(cond);
  // Like desktop, daily and weekly points stop at today.
  const today = monthUtils.currentDay();
  const range =
    (interval === 'Daily' || interval === 'Weekly') &&
    endDayOf(requested.end) > today &&
    startDayOf(requested.start) <= today
      ? { ...requested, end: today }
      : requested;
  const [starting, changes] = await Promise.all([
    runQuery<Array<{ account: string; amount: number }>>(
      q('transactions')
        .filter(f)
        .filter({ date: { $lt: startDayOf(range.start) } })
        .groupBy('account')
        .select(['account', { amount: { $sum: '$amount' } }]),
    ),
    runQuery<Array<{ account: string; period: string; amount: number }>>(
      q('transactions')
        .filter(f)
        .filter(inRange(range))
        .groupBy(['account', periodExpr(interval)])
        .select([
          'account',
          { period: periodExpr(interval) },
          { amount: { $sum: '$amount' } },
        ]),
    ),
  ]);
  const balance: Record<string, number> = {};
  for (const s of starting) balance[s.account] = s.amount;
  const byPeriod = new Map<
    string,
    Array<{ account: string; amount: number }>
  >();
  for (const c of changes) {
    const key = bucketOf(String(c.period), interval, firstDayOfWeekIdx);
    byPeriod.set(key, [...(byPeriod.get(key) ?? []), c]);
  }
  return periodsFor(range, interval, firstDayOfWeekIdx).map(p => {
    for (const c of byPeriod.get(p.key) ?? []) {
      balance[c.account] = (balance[c.account] ?? 0) + c.amount;
    }
    let assets = 0;
    let debts = 0;
    for (const v of Object.values(balance)) {
      if (v >= 0) assets += v;
      else debts += v;
    }
    return {
      month: p.key,
      label: interval === 'Monthly' ? undefined : p.label,
      assets,
      debts,
      net: assets + debts,
      byAccount: { ...balance },
    };
  });
}

// ---------- Cash flow ----------

export type CashFlowPoint = {
  month: string;
  income: number;
  expense: number;
  transfers: number;
  balance: number;
};

export async function cashFlow(
  range: MonthRange,
  cond: Conditions,
): Promise<CashFlowPoint[]> {
  const f = await filterFor(cond);
  // Desktop's cash flow: daily points for short ranges, monthly otherwise.
  const periods = cashFlowPeriods(range);
  const bucket = periods.daily ? 'date' : { $month: '$date' };
  const base = () =>
    q('transactions')
      .filter(f)
      .filter({
        ...inRange({ start: periods.start, end: periods.end }),
        'account.offbudget': false,
      });
  const grouped = (sign: Filter) =>
    runQuery<
      Array<{ month: string; isTransfer: string | null; amount: number }>
    >(
      base()
        .filter(sign)
        .groupBy([bucket, 'payee.transfer_acct'])
        .select([
          { month: bucket },
          { isTransfer: 'payee.transfer_acct' },
          { amount: { $sum: '$amount' } },
        ]),
    );
  const [pos, neg, starting] = await Promise.all([
    grouped({ amount: { $gt: 0 } }),
    grouped({ amount: { $lt: 0 } }),
    runQuery<number>(
      q('transactions')
        .filter(f)
        .filter({
          'account.offbudget': false,
          date: { $lt: periods.start },
        })
        .calculate({ $sum: '$amount' }),
    ),
  ]);
  const points = new Map(
    periods.keys.map(m => [
      m,
      { month: m, income: 0, expense: 0, transfers: 0, balance: 0 },
    ]),
  );
  for (const r of [...pos, ...neg]) {
    const p = points.get(r.month);
    if (!p) continue;
    if (r.isTransfer) p.transfers += r.amount;
    else if (r.amount > 0) p.income += r.amount;
    else p.expense += r.amount;
  }
  let running = starting ?? 0;
  return [...points.values()].map(p => {
    running += p.income + p.expense + p.transfers;
    return { ...p, balance: running };
  });
}

// ---------- Spending by category / group / payee / account ----------

export type BreakdownRow = { id: string | null; amount: number };
export type GroupBy =
  | 'category'
  | 'category.group'
  | 'payee'
  | 'account'
  | 'notes';

/** Totals per key over a range. `type` picks outflows, inflows or net. */
export async function breakdown(
  range: MonthRange,
  cond: Conditions,
  groupBy: GroupBy,
  type: 'payment' | 'deposit' | 'net' = 'payment',
  { includeOffBudget = false }: { includeOffBudget?: boolean } = {},
): Promise<BreakdownRow[]> {
  const f = await filterFor(cond);
  let query = q('transactions').filter(f).filter(inRange(range));
  if (!includeOffBudget) query = query.filter({ 'account.offbudget': false });
  if (groupBy === 'category' || groupBy === 'category.group') {
    query = query.filter({ 'payee.transfer_acct': null });
  }
  if (type === 'payment') query = query.filter({ amount: { $lt: 0 } });
  if (type === 'deposit') query = query.filter({ amount: { $gt: 0 } });
  const rows = await runQuery<Array<{ id: string | null; amount: number }>>(
    query
      .groupBy(groupBy)
      .select([{ id: groupBy }, { amount: { $sum: '$amount' } }]),
  );
  return rows.filter(r => r.amount !== 0);
}

/** Per-month totals per key, for time-based custom reports and Income v Expense. */
/** AQL grouping expression per report interval (Daily/Weekly group by day; weeks are bucketed later). */
function periodExpr(interval: string): string | Record<string, string> {
  if (interval === 'Yearly') return { $year: '$date' };
  if (interval === 'Daily' || interval === 'Weekly') return 'date';
  return { $month: '$date' };
}

export async function breakdownByMonth(
  range: MonthRange,
  cond: Conditions,
  groupBy: GroupBy,
  {
    includeOffBudget = false,
    interval = 'Monthly',
    sign,
  }: {
    includeOffBudget?: boolean;
    interval?: string;
    /** Only outflows (payment) or inflows (deposit), like Actual's Payment/Deposit. */
    sign?: 'payment' | 'deposit';
  } = {},
): Promise<Array<{ id: string | null; month: string; amount: number }>> {
  const f = await filterFor(cond);
  let query = q('transactions').filter(f).filter(inRange(range));
  if (!includeOffBudget) query = query.filter({ 'account.offbudget': false });
  if (sign === 'payment') query = query.filter({ amount: { $lt: 0 } });
  if (sign === 'deposit') query = query.filter({ amount: { $gt: 0 } });
  if (groupBy === 'category' || groupBy === 'category.group') {
    query = query.filter({ 'payee.transfer_acct': null });
  }
  // Custom report tag scope: only transactions whose notes carry one of the tags.
  if (cond.tagNames?.length) {
    query = query.filter({
      $or: cond.tagNames.map(tag => ({ notes: { $like: `%#${tag}%` } })),
    });
  }
  return runQuery(
    query
      .groupBy([groupBy, periodExpr(interval)])
      .select([
        { id: groupBy },
        { month: periodExpr(interval) },
        { amount: { $sum: '$amount' } },
      ]),
  );
}

// ---------- Spending comparison (Actual's Spending report) ----------

export type DailySpend = { day: number; amount: number };

/** Cumulative spending per day of month (outflows to budget categories). */
export async function cumulativeSpending(
  month: string,
  cond: Conditions,
): Promise<DailySpend[]> {
  const f = await filterFor(cond);
  const rows = await runQuery<Array<{ date: string; amount: number }>>(
    q('transactions')
      .filter(f)
      .filter({
        date: { $transform: '$month', $eq: month },
        'account.offbudget': false,
        'payee.transfer_acct': null,
        'category.is_income': false,
      })
      .groupBy('date')
      .select(['date', { amount: { $sum: '$amount' } }]),
  );
  const days = Number(monthUtils.lastDayOfMonth(month).slice(8));
  const perDay = new Array<number>(days).fill(0);
  for (const r of rows) perDay[Number(r.date.slice(8)) - 1] += -r.amount;
  let total = 0;
  return perDay.map((amt, i) => {
    total += amt;
    return { day: i + 1, amount: total };
  });
}

// ---------- Calendar ----------

export type DayTotals = { date: string; income: number; expense: number };

export async function dailyTotals(
  range: MonthRange,
  cond: Conditions,
): Promise<Map<string, DayTotals>> {
  const f = await filterFor(cond);
  const base = () =>
    q('transactions')
      .filter(f)
      .filter({
        ...inRange(range),
        'account.offbudget': false,
        'payee.transfer_acct': null,
      });
  const [inc, exp] = await Promise.all([
    runQuery<Array<{ date: string; amount: number }>>(
      base()
        .filter({ amount: { $gt: 0 } })
        .groupBy('date')
        .select(['date', { amount: { $sum: '$amount' } }]),
    ),
    runQuery<Array<{ date: string; amount: number }>>(
      base()
        .filter({ amount: { $lt: 0 } })
        .groupBy('date')
        .select(['date', { amount: { $sum: '$amount' } }]),
    ),
  ]);
  const map = new Map<string, DayTotals>();
  const get = (d: string) =>
    map.get(d) ?? map.set(d, { date: d, income: 0, expense: 0 }).get(d)!;
  for (const r of inc) get(r.date).income += r.amount;
  for (const r of exp) get(r.date).expense += r.amount;
  return map;
}

// ---------- Summary ----------

/** Desktop's summary window as an AQL date filter (see `summaryWindow`). */
export function summaryRange(range: MonthRange): Filter {
  const { start, end } = summaryWindow(range);
  return { $and: [{ date: { $gte: start } }, { date: { $lte: end } }] };
}

/** Desktop's summary-spreadsheet: the value plus the fraction behind it. */
export async function summaryValue(
  range: MonthRange,
  cond: Conditions,
  type: SummaryType,
  divisor?: Conditions,
  /** Desktop's "All time divisor": the divisor ignores the date range. */
  divisorAllTime = false,
): Promise<SummaryResult> {
  const f = await filterFor(cond);
  const window = summaryWindow(range);
  const base = q('transactions').filter(f).filter(summaryRange(range));
  const [sum, count] = await Promise.all([
    runQuery<number>(base.calculate({ $sum: '$amount' })),
    runQuery<number>(base.calculate({ $count: '$id' })),
  ]);
  let divisorSum = 0;
  if (type === 'percentage') {
    const df = await filterFor(divisor ?? {});
    const divisorQuery = q('transactions').filter(df);
    divisorSum =
      (await runQuery<number>(
        (divisorAllTime
          ? divisorQuery
          : divisorQuery.filter(summaryRange(range))
        ).calculate({ $sum: '$amount' }),
      )) ?? 0;
  }
  return summarize(type, window, sum ?? 0, count ?? 0, divisorSum);
}

/** Earliest transaction month, for "All time" ranges. */
export async function earliestMonth(): Promise<string> {
  const rows = await runQuery<Array<{ date: string }>>(
    q('transactions').orderBy({ date: 'asc' }).select('date').limit(1),
  );
  return rows[0]
    ? monthUtils.monthFromDate(rows[0].date)
    : monthUtils.currentMonth();
}

/** Average cumulative spending per day across several months. */
export async function averageCumulativeSpending(
  months: string[],
  cond: Conditions,
): Promise<DailySpend[]> {
  if (!months.length) return [];
  const series = await Promise.all(
    months.map(m => cumulativeSpending(m, cond)),
  );
  return Array.from({ length: 31 }, (_, i) => ({
    day: i + 1,
    amount: Math.round(
      series.reduce(
        (s, days) => s + (days[i] ?? days.at(-1) ?? { amount: 0 }).amount,
        0,
      ) / series.length,
    ),
  }));
}

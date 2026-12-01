import type {
  BalanceForecastWidget,
  ForecastResult,
  ForecastSeries,
} from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';

import { send } from '#lib/backend';

export type ForecastMeta = NonNullable<BalanceForecastWidget['meta']>;
export type ForecastPoint = { date: string; balance: number };
export type ForecastLine = {
  id: string;
  name: string;
  points: ForecastPoint[];
  lowest: ForecastResult['lowestBalance'];
  end: number;
};

/** Actual compares at most four forecast lines. */
export const MAX_FORECAST_SERIES = 4;

const deps = [
  'transactions',
  'schedules',
  'accounts',
  'payees',
  'categories',
  'rules',
];

async function generate(
  req: Pick<ForecastSeries, 'accounts' | 'conditions' | 'conditionsOp'>,
  meta: ForecastMeta,
  startDate: string,
  endDate: string,
) {
  const res = (await send('forecast/generate', {
    accountIds: req.accounts,
    conditions: req.conditions,
    conditionsOp: req.conditionsOp,
    startDate,
    endDate,
    source: meta.source ?? 'schedules',
    includeAccountlessSchedules: req.accounts === undefined,
  } as never)) as ForecastResult;
  // Carry each account's latest balance forward and sum per date.
  const latest = new Map<string, number>();
  const byDate = new Map<string, number>();
  for (const p of [...res.dataPoints].sort((a, b) =>
    a.date.localeCompare(b.date),
  )) {
    latest.set(p.accountId, p.balance);
    byDate.set(
      p.date,
      [...latest.values()].reduce((a, b) => a + b, 0),
    );
  }
  let points: ForecastPoint[] = [...byDate.entries()].map(
    ([date, balance]) => ({
      date,
      balance,
    }),
  );
  if (meta.granularity === 'Monthly') {
    const monthEnd = new Map<string, ForecastPoint>();
    for (const p of points) monthEnd.set(p.date.slice(0, 7), p);
    points = [...monthEnd.values()];
  }
  return {
    points,
    lowest: res.lowestBalance,
    end: points.at(-1)?.balance ?? 0,
    /** Raw per-account points, for the contributors summary. */
    result: res,
  };
}

/** Comparison lines only apply to schedule forecasts (as in Actual). */
export function activeSeries(meta: ForecastMeta) {
  return meta.source !== 'tracking-budget' && meta.series?.length
    ? meta.series
    : undefined;
}

/** Total forecast balance per day (or month end) across the chosen accounts. */
export function useForecast(
  meta: ForecastMeta,
  startDate: string,
  endDate: string,
) {
  return useQuery({
    queryKey: [
      ...deps,
      'report',
      'forecast',
      meta.accounts,
      meta.conditions,
      meta.conditionsOp,
      meta.source,
      meta.granularity,
      startDate,
      endDate,
    ],
    queryFn: () =>
      generate(
        {
          accounts: meta.accounts,
          conditions: meta.conditions ?? [],
          conditionsOp: meta.conditionsOp ?? 'and',
        },
        meta,
        startDate,
        endDate,
      ),
  });
}

/** One forecast per comparison line (Actual's "Compare lines"). */
export function useForecastLines(
  meta: ForecastMeta,
  startDate: string,
  endDate: string,
) {
  const series = activeSeries(meta);
  return useQuery({
    queryKey: [
      ...deps,
      'report',
      'forecast-lines',
      series,
      meta.source,
      meta.granularity,
      startDate,
      endDate,
    ],
    enabled: !!series,
    placeholderData: prev => prev,
    queryFn: async (): Promise<ForecastLine[]> =>
      Promise.all(
        (series ?? []).map(async line => ({
          id: line.id,
          name: line.name,
          ...(await generate(line, meta, startDate, endDate)),
        })),
      ),
  });
}

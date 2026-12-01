import * as monthUtils from '@actual-app/core/shared/months';
import { useQuery } from '@tanstack/react-query';

import type { MonthRange } from '#features/reports/range';

import { createAgeOfMoneySpreadsheet } from './age-of-money-spreadsheet';
import type {
  AgeOfMoneyData,
  AgeOfMoneyParams,
} from './age-of-money-spreadsheet';
import { createCrossoverSpreadsheet } from './crossover-spreadsheet';
import type { CrossoverData, CrossoverParams } from './crossover-spreadsheet';

const deps = ['transactions', 'accounts', 'categories', 'payees'];

/** Runs one of desktop-client's ported report spreadsheets as a query. */
function run<T>(
  fn: (s: unknown, set: (d: T) => void) => Promise<void>,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    fn(null, resolve).catch(reject);
  });
}

export function useAgeOfMoney(
  range: MonthRange | null,
  p: Omit<AgeOfMoneyParams, 'start' | 'end'>,
) {
  return useQuery({
    queryKey: [...deps, 'report', 'age-of-money', range, p],
    enabled: !!range,
    queryFn: () =>
      run<AgeOfMoneyData>(
        createAgeOfMoneySpreadsheet({
          ...p,
          start: range!.start,
          end: range!.end,
        }),
      ),
  });
}

/** Crossover uses whole months only, so the range ends last month. */
export function crossoverRange(range: MonthRange): MonthRange {
  const last = monthUtils.subMonths(monthUtils.currentMonth(), 1);
  const end = range.end > last ? last : range.end;
  return { start: range.start > end ? end : range.start, end };
}

export function useCrossover(
  range: MonthRange | null,
  p: Omit<CrossoverParams, 'start' | 'end'> | null,
) {
  return useQuery({
    queryKey: [...deps, 'report', 'crossover', range, p],
    enabled: !!range && !!p,
    queryFn: () => {
      const r = crossoverRange(range!);
      return run<CrossoverData>(
        createCrossoverSpreadsheet({
          ...p!,
          start: r.start,
          end: r.end,
        }) as never,
      );
    },
  });
}

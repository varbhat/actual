import { useMemo } from 'react';

import {
  getMonteCarloHorizonYears,
  rankSimulationsWorstFirst,
  runMonteCarloSimulation,
} from './monteCarloSimulation';
import type { MonteCarloConfig } from './monteCarloSimulation';
import { useResolvedMonteCarloConfig } from './useResolvedMonteCarloConfig';

/**
 * Runs the (seeded, main-thread) simulation once per config, like the
 * desktop report: linked pots use live balances, and nothing runs until
 * those balances have arrived.
 */
export function useMonteCarloSimulation(
  config: MonteCarloConfig,
  todaysMoney: boolean,
) {
  const { resolvedConfig, hasLiveBalances } =
    useResolvedMonteCarloConfig(config);
  const simulation = useMemo(() => {
    if (!hasLiveBalances) return null;
    const params = {
      ...resolvedConfig,
      horizonYears: getMonteCarloHorizonYears(resolvedConfig),
      deflateToTodaysMoney: todaysMoney,
    };
    const result = runMonteCarloSimulation(params);
    return {
      params,
      result,
      ranked: rankSimulationsWorstFirst(
        result.endingBalances,
        result.depletionYearBySimulation,
      ),
    };
  }, [resolvedConfig, hasLiveBalances, todaysMoney]);
  return { simulation, resolvedConfig };
}

/** Year-by-year rows for one run (runs are seeded, so a re-run reproduces it). */
export function useRunDetail(
  simulation: ReturnType<typeof useMonteCarloSimulation>['simulation'],
  runIndex: number | null,
) {
  return useMemo(
    () =>
      simulation == null || runIndex == null
        ? null
        : (runMonteCarloSimulation({
            ...simulation.params,
            captureRunDetail: runIndex,
          }).runDetail ?? null),
    [simulation, runIndex],
  );
}

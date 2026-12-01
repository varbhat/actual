// Ported from desktop-client's reports/monte-carlo/useResolvedMonteCarloConfig.ts.
import { useMemo } from 'react';

import { useAccountBalances } from '#lib/data';

import type { MonteCarloConfig } from './monteCarloSimulation';

type ResolvedMonteCarloConfig = {
  resolvedConfig: MonteCarloConfig;
  /**
   * False while any linked account's balance is still on its way: the
   * balances arrive one at a time, so simulating before they all have
   * would run on stale starting balances and then re-run per arrival
   */
  hasLiveBalances: boolean;
};

/**
 * Resolves account-linked pots to their live balances: a linked pot takes
 * the account's current balance, falling back to its stored starting
 * balance until the live value arrives. Shared by the report page and the
 * dashboard card so both simulate the same portfolio.
 */
export function useResolvedMonteCarloConfig(
  config: MonteCarloConfig,
): ResolvedMonteCarloConfig {
  const linkedAccountIds = config.pots
    .map(pot => pot.accountId)
    .filter((id): id is string => id != null);
  // web-next reads every account's balance in one query (lib/data).
  const { data: balances } = useAccountBalances();
  const idsKey = linkedAccountIds.join(',');
  const accountBalances = useMemo(() => {
    const out: Record<string, number | null> = {};
    if (balances) {
      for (const id of idsKey ? idsKey.split(',') : []) {
        out[id] = balances.get(id)?.balance ?? null;
      }
    }
    return out;
  }, [balances, idsKey]);
  const hasLiveBalances = !!balances || linkedAccountIds.length === 0;

  // Memoized by hand: this plain .ts file sits outside the React
  // Compiler's include (.tsx only), and the compiled consumers key their
  // auto-memoized simulation runs on this object's identity - a fresh
  // object every render would re-simulate on every unrelated re-render
  const resolvedConfig = useMemo(
    () => ({
      ...config,
      pots: config.pots.map(pot => {
        const balance =
          pot.accountId != null ? accountBalances[pot.accountId] : null;
        return balance != null
          ? { ...pot, startingBalance: Math.max(0, balance) }
          : pot;
      }),
    }),
    [config, accountBalances],
  );

  return useMemo(
    () => ({ resolvedConfig, hasLiveBalances }),
    [resolvedConfig, hasLiveBalances],
  );
}

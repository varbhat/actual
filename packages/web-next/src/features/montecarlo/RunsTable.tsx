import { Trans, useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';

import { mcMoney } from './mcMoney';
import type { MonteCarloResult } from './monteCarloSimulation';

const PERCENTILES = [0, 0.05, 0.1, 0.25, 0.3, 0.5, 0.7, 0.75, 0.9, 1];

/** Runs ranked worst-first, sampled at percentiles; pick one to see it year by year. */
export function RunsTable({
  result,
  ranked,
  startAge,
  selected,
  onSelect,
}: {
  result: MonteCarloResult;
  ranked: number[];
  startAge: number;
  selected: number | null;
  onSelect: (runIndex: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <table className="w-full text-[13px] tabular-nums">
      <thead className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
        <tr className="border-b border-line">
          <th className="px-2 py-2 text-left">
            <Trans>Percentile</Trans>
          </th>
          <th className="px-2 py-2 text-right">
            <Trans>Ending balance</Trans>
          </th>
          <th className="px-2 py-2 text-right">
            <Trans>Total withdrawn</Trans>
          </th>
          <th className="px-2 py-2 text-right">
            <Trans>Ran out at</Trans>
          </th>
        </tr>
      </thead>
      <tbody>
        {PERCENTILES.map(p => {
          const run = ranked[Math.round(p * (result.simulationCount - 1))];
          const depleted = result.depletionYearBySimulation[run];
          return (
            <tr
              key={p}
              onClick={() => onSelect(run)}
              aria-selected={selected === run}
              className={cn(
                'cursor-pointer border-b border-line hover:bg-surface',
                selected === run && 'bg-primary-soft',
              )}
            >
              <td className="px-2 py-1.5">
                {p === 0
                  ? t('Worst run')
                  : p === 1
                    ? t('Best run')
                    : t('{{n}}th percentile', { n: Math.round(p * 100) })}
              </td>
              <td className="privacy-blur px-2 py-1.5 text-right">
                <span className="privacy-blur">
                  {mcMoney(result.endingBalances[run])}
                </span>
              </td>
              <td className="privacy-blur px-2 py-1.5 text-right">
                <span className="privacy-blur">
                  {mcMoney(result.totalWithdrawnBySimulation[run])}
                </span>
              </td>
              <td
                className={cn(
                  'px-2 py-1.5 text-right',
                  depleted >= 0 && 'text-danger',
                )}
              >
                {depleted >= 0
                  ? t('Age {{age}}', { age: startAge + depleted - 1 })
                  : t('Lasted')}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

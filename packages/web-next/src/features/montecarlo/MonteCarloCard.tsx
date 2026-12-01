import { useMemo } from 'react';
import { Trans } from 'react-i18next';

import type { MonteCarloWidget } from '@actual-app/core/types/models';

import { cn } from '#components/ui/cn';

import { FanChart } from './FanChart';
import { monteCarloConfigFromMeta } from './monteCarloSimulation';
import { useMonteCarloSimulation } from './useMonteCarloSimulation';

/** Dashboard card: success rate plus a compact portfolio chart. */
export function MonteCarloCard({
  meta,
  height,
}: {
  meta: MonteCarloWidget['meta'];
  height: number;
}) {
  const config = useMemo(() => monteCarloConfigFromMeta(meta), [meta]);
  const { simulation } = useMonteCarloSimulation(config, true);
  const result = simulation?.result;
  if (!result) {
    return <div className="m-2 h-16 animate-pulse rounded-lg bg-surface" />;
  }
  return (
    <div className="flex h-full flex-col">
      <div className="py-2">
        <div className="text-[12px] text-ink-muted">
          <Trans>Success rate</Trans>
        </div>
        <div
          className={cn(
            'text-2xl font-bold tabular-nums',
            result.successRate >= 0.75
              ? 'text-success'
              : result.successRate >= 0.5
                ? 'text-warning'
                : 'text-danger',
          )}
        >
          {Math.round(result.successRate * 1000) / 10}%
        </div>
      </div>
      {height > 140 && (
        <FanChart
          result={result}
          startAge={config.currentAge}
          height={height - 80}
          legend={false}
        />
      )}
    </div>
  );
}

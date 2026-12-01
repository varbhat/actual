import { useTranslation } from 'react-i18next';

import { ChartLegend } from '#components/charts/ChartLegend';
import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { seriesPalette } from '#components/charts/palette';

import { getMonteCarloPotLabel } from './monteCarloSimulation';
import type {
  MonteCarloPot,
  MonteCarloRunDetailRow,
} from './monteCarloSimulation';

/** Each pot's end-of-year balance for one run (desktop's "Pot balances"). */
export function PotBalancesChart({
  rows,
  pots,
  startAge,
}: {
  rows: MonteCarloRunDetailRow[];
  pots: MonteCarloPot[];
  startAge: number;
}) {
  const { t } = useTranslation();
  const names = pots.map((_, i) => getMonteCarloPotLabel(pots, i, t));
  const first = rows[0];
  const colors = names.map((_, i) => seriesPalette[i % seriesPalette.length]);
  return (
    <div>
      <LineSeriesChart
        ariaLabel={t('Pot balances')}
        height={320}
        series={names}
        colors={colors}
        points={[
          ...(first
            ? names.map((series, i) => ({
                x: String(startAge),
                series,
                value: first.potStartBalances[i] ?? 0,
              }))
            : []),
          ...rows.flatMap(row =>
            names.map((series, i) => ({
              x: String(startAge + row.year),
              series,
              value: row.potBalances[i] ?? 0,
            })),
          ),
        ]}
      />
      <ChartLegend
        items={names.map((label, i) => ({ label, color: colors[i] }))}
      />
    </div>
  );
}

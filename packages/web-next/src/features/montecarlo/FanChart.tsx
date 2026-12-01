import { useTranslation } from 'react-i18next';

import { ChartLegend } from '#components/charts/ChartLegend';
import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { chartColors, seriesPalette } from '#components/charts/palette';

import type { MonteCarloResult } from './monteCarloSimulation';

/** Portfolio balance by age: percentile lines plus the single worst run. */
export function FanChart({
  result,
  startAge,
  height = 360,
  legend = true,
}: {
  result: MonteCarloResult;
  startAge: number;
  height?: number;
  legend?: boolean;
}) {
  const { t } = useTranslation();
  const lines = [
    ['p90', t('Optimistic (90th percentile)')],
    ['p70', t('70th percentile')],
    ['p50', t('Median')],
    ['p30', t('Pessimistic (30th percentile)')],
    ['p5', t('Worst case (5th percentile)')],
  ] as const;
  const worst = t('Single worst run');
  const series = [...lines.map(([, l]) => l), worst];
  const colors = [
    seriesPalette[2],
    seriesPalette[1],
    chartColors.assets,
    seriesPalette[3],
    chartColors.debts,
    '#9a978f',
  ];
  return (
    <div>
      <LineSeriesChart
        ariaLabel={t('Portfolio performance')}
        height={height}
        series={[...lines.map(([, l]) => l), worst]}
        colors={[
          seriesPalette[2],
          seriesPalette[1],
          chartColors.assets,
          seriesPalette[3],
          chartColors.debts,
          '#9a978f',
        ]}
        points={[
          ...result.percentileBands.flatMap(b =>
            lines.map(([key, label]) => ({
              x: String(startAge + b.year),
              series: label,
              value: b[key],
            })),
          ),
          ...result.worstRunPath.map((v, year) => ({
            x: String(startAge + year),
            series: worst,
            value: v,
          })),
        ]}
      />
      {legend && (
        <ChartLegend
          items={series.map((label, i) => ({ label, color: colors[i] }))}
        />
      )}
    </div>
  );
}

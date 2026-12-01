import { useTranslation } from 'react-i18next';

import { BarLineChart } from '#components/charts/BarLineChart';
import { chartColors } from '#components/charts/palette';

import type { MonteCarloResult } from './monteCarloSimulation';

/** "When did the pot run out?" - failed runs by the age the money ran out. */
export function DepletionHistogram({
  result,
  startAge,
}: {
  result: MonteCarloResult;
  startAge: number;
}) {
  const { t } = useTranslation();
  const series = t('Runs that ran out');
  return (
    <BarLineChart
      ariaLabel={t('When did the pot run out?')}
      height={220}
      series={[series]}
      colors={[chartColors.debts]}
      tickFormat={v => String(Math.round(v))}
      bars={result.depletionHistogram.map(d => ({
        label: String(startAge + d.year - 1),
        series,
        value: d.count,
      }))}
    />
  );
}

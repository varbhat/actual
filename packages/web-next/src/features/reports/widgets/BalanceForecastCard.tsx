import { useTranslation } from 'react-i18next';

import type { BalanceForecastWidget } from '@actual-app/core/types/models';

import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { chartColors, seriesPalette } from '#components/charts/palette';
import { forecastWindow } from '#features/reports/forecastRange';
import {
  activeSeries,
  useForecast,
  useForecastLines,
} from '#features/reports/useForecast';
import { formatMoney } from '#lib/format';

import { Stat } from './Stat';

export function BalanceForecastCard({
  meta,
  height,
}: {
  meta: BalanceForecastWidget['meta'];
  height: number;
}) {
  const { t } = useTranslation();
  const { start, end } = forecastWindow(meta);
  const { data } = useForecast(meta ?? {}, start, end);
  const series = activeSeries(meta ?? {});
  const { data: lines = [] } = useForecastLines(meta ?? {}, start, end);
  const name = (n: string, i: number) =>
    n.trim() || t('Line {{number}}', { number: i + 1 });
  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-2 gap-3 py-2">
        <Stat label={t('Ending balance')} value={formatMoney(data?.end ?? 0)} />
        <Stat
          label={t('Lowest point')}
          tone={(data?.lowest?.balance ?? 0) < 0 ? 'negative' : undefined}
          value={formatMoney(data?.lowest?.balance ?? 0)}
        />
      </div>
      {height > 120 && series && (
        <LineSeriesChart
          ariaLabel={t('Balance forecast')}
          height={height - 70}
          zeroBased={meta?.yAxisBase === 'Zero-Based'}
          series={series.map((l, i) => name(l.name, i))}
          colors={series.map((_, i) => seriesPalette[i % seriesPalette.length])}
          points={series.flatMap((line, i) =>
            (lines.find(l => l.id === line.id)?.points ?? []).map(p => ({
              x: p.date,
              series: name(line.name, i),
              value: p.balance,
            })),
          )}
        />
      )}
      {height > 120 && !series && (
        <LineSeriesChart
          ariaLabel={t('Balance forecast')}
          height={height - 70}
          zeroBased={meta?.yAxisBase === 'Zero-Based'}
          series={[t('Forecast')]}
          colors={[chartColors.assets]}
          points={(data?.points ?? []).map(p => ({
            x: p.date,
            series: t('Forecast'),
            value: p.balance,
          }))}
        />
      )}
    </div>
  );
}

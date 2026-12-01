import { Trans, useTranslation } from 'react-i18next';

import type { AgeOfMoneyWidget } from '@actual-app/core/types/models';

import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { chartColors } from '#components/charts/palette';
import { cn } from '#components/ui/cn';
import { useAgeOfMoney } from '#features/reports/calc/useCalc';
import { ageClass } from '#features/reports/numberTone';
import { useRange } from '#features/reports/useReportData';

import { TrendBadge } from './TrendBadge';

export function AgeOfMoneyCard({
  meta,
  height,
}: {
  meta: AgeOfMoneyWidget['meta'];
  height: number;
}) {
  const { t } = useTranslation();
  const range = useRange(meta?.timeFrame);
  const { data } = useAgeOfMoney(range, {
    conditions: meta?.conditions,
    conditionsOp: meta?.conditionsOp,
    granularity: meta?.granularity,
  });
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2">
        <span
          className={cn(
            'privacy-blur text-2xl font-bold tabular-nums',
            ageClass(data?.currentAge),
          )}
        >
          {data?.currentAge != null
            ? t('{{n}} days', { n: Math.round(data.currentAge) })
            : t('N/A')}
        </span>
        {data?.currentAge != null && <TrendBadge trend={data.trend} />}
        {data?.insufficientData && (
          <span className="text-[11px] text-warning">
            <Trans>Incomplete data</Trans>
          </span>
        )}
      </div>
      {height > 120 && data && (
        <LineSeriesChart
          ariaLabel={t('Age of money')}
          height={height - 70}
          series={[t('Age of money')]}
          colors={[chartColors.assets]}
          points={data.graphData.map(g => ({
            x: g.date,
            series: t('Age of money'),
            value: Math.round(g.ageOfMoney),
          }))}
          tickFormat={String}
        />
      )}
    </div>
  );
}

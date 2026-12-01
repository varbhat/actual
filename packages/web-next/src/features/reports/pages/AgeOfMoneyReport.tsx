import { Trans, useTranslation } from 'react-i18next';

import type { AgeOfMoneyWidget } from '@actual-app/core/types/models';

import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { chartColors } from '#components/charts/palette';
import { FilterBar } from '#components/filters/FilterBar';
import { cn } from '#components/ui/cn';
import { Segmented } from '#components/ui/Segmented';
import { useAgeOfMoney } from '#features/reports/calc/useCalc';
import { Card } from '#features/reports/Card';
import { useEarliestMonth } from '#features/reports/dashboard';
import { ageClass } from '#features/reports/numberTone';
import { RangePicker } from '#features/reports/RangePicker';
import { ReportShell } from '#features/reports/ReportShell';
import { useRange } from '#features/reports/useReportData';
import { useWidgetState } from '#features/reports/useWidgetState';
import { TrendBadge } from '#features/reports/widgets/TrendBadge';

type Meta = NonNullable<AgeOfMoneyWidget['meta']>;

export function AgeOfMoneyReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const { meta, update, save, dirty } = useWidgetState<Meta>(widgetId, {
    conditions: [],
    conditionsOp: 'and',
    granularity: 'monthly',
  });
  const { data: earliest = '' } = useEarliestMonth();
  const range = useRange(meta.timeFrame);
  const { data } = useAgeOfMoney(range, {
    conditions: meta.conditions,
    conditionsOp: meta.conditionsOp,
    granularity: meta.granularity,
  });
  const granularities = [
    ['daily', t('Daily')],
    ['weekly', t('Weekly')],
    ['monthly', t('Monthly')],
  ] as const;
  return (
    <ReportShell
      title={meta.name || t('Age of money')}
      onSaveWidget={save}
      dirty={dirty}
      filters={
        <>
          <RangePicker
            value={meta.timeFrame}
            range={range}
            earliest={earliest}
            onChange={timeFrame => update({ timeFrame })}
            allowDays
          />
          <FilterBar
            conditions={meta.conditions ?? []}
            conditionsOp={meta.conditionsOp ?? 'and'}
            onChange={(conditions, conditionsOp) =>
              update({ conditions, conditionsOp })
            }
          />
        </>
      }
      actions={
        <Segmented
          value={meta.granularity ?? 'monthly'}
          onChange={g => update({ granularity: g })}
          label={t('Granularity')}
          options={granularities.map(([g, label]) => ({ value: g, label }))}
        />
      }
    >
      <Card>
        <div className="text-[13px] text-ink-muted">
          <Trans>Age of money</Trans>
        </div>
        <div className="mb-4 flex flex-wrap items-baseline gap-3">
          <span
            className={cn(
              'privacy-blur text-3xl font-bold tabular-nums',
              ageClass(data?.currentAge),
            )}
          >
            {data?.currentAge != null
              ? t('{{n}} days', { n: Math.round(data.currentAge) })
              : t('N/A')}
          </span>
          {data && <TrendBadge trend={data.trend} />}
        </div>
        {data?.insufficientData && (
          <p className="mb-3 text-[12px] text-warning">
            {t(
              'Note: Some expenses could not be matched to income (spending exceeded income in this period)',
            )}
          </p>
        )}
        <LineSeriesChart
          ariaLabel={t('Age of money')}
          height={360}
          series={[t('Age of money')]}
          colors={[chartColors.assets]}
          tickFormat={String}
          points={(data?.graphData ?? []).map(g => ({
            x: g.date,
            series: t('Age of money'),
            value: Math.round(g.ageOfMoney),
          }))}
        />
      </Card>
      <Card>
        <h2 className="mb-1 font-bold">
          <Trans>What is age of money?</Trans>
        </h2>
        <p className="text-[13px] text-ink-muted">
          {t(
            'Age of money is how many days, on average, a dollar sits between the day you receive it and the day you spend it. Spending is matched to the oldest income first. A higher number means you are spending money you earned longer ago.',
          )}
        </p>
      </Card>
    </ReportShell>
  );
}

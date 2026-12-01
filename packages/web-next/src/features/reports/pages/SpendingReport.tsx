import { Trans, useTranslation } from 'react-i18next';

import * as monthUtils from '@actual-app/core/shared/months';
import type { SpendingWidget } from '@actual-app/core/types/models';

import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { chartColors } from '#components/charts/palette';
import { FilterBar } from '#components/filters/FilterBar';
import { Card } from '#features/reports/Card';
import { useEarliestMonth } from '#features/reports/dashboard';
import { ReportShell } from '#features/reports/ReportShell';
import { useWidgetState } from '#features/reports/useWidgetState';
import { useSpendingSeries } from '#features/reports/widgets/SpendingCard';
import { Stat } from '#features/reports/widgets/Stat';
import { formatMoney, monthLabel } from '#lib/format';

type Meta = NonNullable<SpendingWidget['meta']>;

export function SpendingReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const { meta, update, save, dirty } = useWidgetState<Meta>(widgetId, {
    conditions: [],
    conditionsOp: 'and',
    isLive: true,
    mode: 'single-month',
  });
  const { data: earliest = monthUtils.currentMonth() } = useEarliestMonth();
  const { compare, compareTo, current, previous, compareLabel, mode } =
    useSpendingSeries(meta);
  const months = monthUtils
    .rangeInclusive(
      earliest || monthUtils.currentMonth(),
      monthUtils.currentMonth(),
    )
    .reverse();
  const isCurrent = compare === monthUtils.currentMonth();
  const today = isCurrent
    ? Number(monthUtils.currentDay().slice(8))
    : current.length;
  const la = monthLabel(compare, 'MMMM yyyy');
  const lb =
    mode === 'single-month' ? monthLabel(compareTo, 'MMMM yyyy') : compareLabel;
  const a = current[today - 1]?.amount ?? 0;
  const b = previous[Math.min(today, previous.length) - 1]?.amount ?? 0;
  const points = [
    ...current
      .filter(d => d.day <= today)
      .map(d => ({ x: String(d.day), series: la, value: d.amount })),
    ...previous.map(d => ({ x: String(d.day), series: lb, value: d.amount })),
  ];
  const select =
    'h-8 rounded-lg bg-primary-soft px-2 text-[13px] font-semibold text-primary';
  return (
    <ReportShell
      title={meta.name || t('Monthly spending')}
      onSaveWidget={save}
      dirty={dirty}
      filters={
        <>
          <span className="text-[13px] text-ink-muted">
            <Trans>Compare</Trans>
          </span>
          <select
            aria-label={t('Month')}
            className={select}
            value={(meta.isLive ?? true) ? 'live' : compare}
            onChange={e =>
              e.target.value === 'live'
                ? update({ isLive: true })
                : update({
                    isLive: false,
                    compare: e.target.value,
                    compareTo:
                      meta.compareTo ?? monthUtils.subMonths(e.target.value, 1),
                  })
            }
          >
            <option value="live">{t('This month (live)')}</option>
            {months.map(m => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </select>
          <span className="text-[13px] text-ink-muted">{t('to')}</span>
          <select
            aria-label={t('Compare with')}
            className={select}
            value={
              mode === 'single-month'
                ? 'month'
                : mode === 'budget'
                  ? 'budget'
                  : `avg-${meta.averageRange?.mode === 'last-n-months' ? meta.averageRange.months : (meta.averageRange?.mode ?? 3)}`
            }
            onChange={e => {
              const v = e.target.value;
              if (v === 'month') {
                update({ mode: 'single-month' });
              } else if (v === 'budget') {
                update({ mode: 'budget' });
              } else if (v === 'avg-year-to-date') {
                update({
                  mode: 'average',
                  averageRange: { mode: 'year-to-date' },
                });
              } else if (v === 'avg-all-time') {
                update({ mode: 'average', averageRange: { mode: 'all-time' } });
              } else {
                update({
                  mode: 'average',
                  averageRange: {
                    mode: 'last-n-months',
                    months: Number(v.slice(4)) as 3 | 6 | 12,
                  },
                });
              }
            }}
          >
            <option value="month">
              <Trans>A single month</Trans>
            </option>
            <option value="budget">
              <Trans>Budgeted</Trans>
            </option>
            <option value="avg-3">{t('Average of last 3 months')}</option>
            <option value="avg-6">{t('Average of last 6 months')}</option>
            <option value="avg-12">{t('Average of last 12 months')}</option>
            <option value="avg-year-to-date">
              <Trans>Average year to date</Trans>
            </option>
            <option value="avg-all-time">
              <Trans>Average all time</Trans>
            </option>
          </select>
          {mode === 'single-month' && (
            <select
              aria-label={t('Compare to')}
              className={select}
              disabled={meta.isLive ?? true}
              value={compareTo}
              onChange={e => update({ compareTo: e.target.value })}
            >
              {months.map(m => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          )}
          <FilterBar
            conditions={meta.conditions ?? []}
            conditionsOp={meta.conditionsOp ?? 'and'}
            onChange={(conditions, conditionsOp) =>
              update({ conditions, conditionsOp })
            }
          />
        </>
      }
    >
      <Card>
        <div className="mb-4 grid max-w-2xl grid-cols-3 gap-4">
          <Stat
            label={isCurrent ? t('Spent month to date') : la}
            swatch={chartColors.assets}
            value={formatMoney(a)}
          />
          <Stat
            label={lb}
            swatch={chartColors.compare}
            value={formatMoney(b)}
          />
          <Stat
            label={a <= b ? t('Spent less') : t('Spent more')}
            tone={a === b ? 'neutral' : a < b ? 'positive' : 'negative'}
            value={formatMoney(Math.abs(b - a))}
          />
        </div>
        <LineSeriesChart
          points={points}
          series={[la, lb]}
          colors={[chartColors.assets, chartColors.compare]}
          ariaLabel={t('Cumulative spending by day')}
          height={380}
        />
        <p className="mt-2 text-[12px] text-ink-muted">
          {t(
            'Cumulative spending in budget categories by day of month. Transfers and income are excluded.',
          )}
        </p>
      </Card>
    </ReportShell>
  );
}

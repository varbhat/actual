import { useTranslation } from 'react-i18next';

import * as monthUtils from '@actual-app/core/shared/months';
import type { SpendingWidget } from '@actual-app/core/types/models';

import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { chartColors } from '#components/charts/palette';
import {
  useAverageSpending,
  useCumulativeSpending,
} from '#features/reports/useReportData';
import { useBudgetMonth } from '#lib/budget';
import { formatMoney, monthLabel } from '#lib/format';

import { Stat } from './Stat';

/**
 * Actual's spending comparison: cumulative spending this month against a
 * compare month, an N-month average, or the month's total budgeted.
 */
export function useSpendingSeries(meta: SpendingWidget['meta']) {
  const { t } = useTranslation();
  const live = meta?.isLive ?? true;
  const mode = meta?.mode ?? 'single-month';
  const compare =
    live || !meta?.compare ? monthUtils.currentMonth() : meta.compare;
  const compareTo =
    live || !meta?.compareTo
      ? monthUtils.subMonths(compare, 1)
      : meta.compareTo;
  const avg = meta?.averageRange ?? { mode: 'last-n-months', months: 3 };
  const avgMonths =
    avg.mode === 'last-n-months'
      ? Array.from({ length: avg.months }, (_, i) =>
          monthUtils.subMonths(compare, i + 1),
        )
      : avg.mode === 'year-to-date'
        ? monthUtils.rangeInclusive(
            monthUtils.getYearStart(compare),
            monthUtils.subMonths(compare, 1),
          )
        : Array.from({ length: 12 }, (_, i) =>
            monthUtils.subMonths(compare, i + 1),
          );
  const a = useCumulativeSpending(compare, meta ?? {});
  const b = useCumulativeSpending(compareTo, meta ?? {});
  const avgQ = useAverageSpending(avgMonths, meta ?? {}, mode === 'average');
  const budgetMonth = useBudgetMonth(compare);
  const current = a.data ?? [];
  let previous = b.data ?? [];
  let compareLabel = monthLabel(compareTo, 'MMM yyyy');
  if (mode === 'average') {
    previous = (avgQ.data ?? []).slice(0, current.length || 31);
    compareLabel = t('Average ({{n}} months)', { n: avgMonths.length });
  } else if (mode === 'budget') {
    const total = Math.abs(budgetMonth.data?.get('total-budgeted') ?? 0);
    const days = current.length || 30;
    previous = Array.from({ length: days }, (_, i) => ({
      day: i + 1,
      amount: Math.round((total * (i + 1)) / days),
    }));
    compareLabel = t('Budgeted');
  }
  return { compare, compareTo, current, previous, compareLabel, mode };
}

export function SpendingCard({
  meta,
  height,
}: {
  meta: SpendingWidget['meta'];
  height: number;
}) {
  const { t } = useTranslation();
  const { compare, current, previous, compareLabel } = useSpendingSeries(meta);
  const today =
    compare === monthUtils.currentMonth()
      ? Number(monthUtils.currentDay().slice(8))
      : current.length;
  const nowA = current[today - 1]?.amount ?? 0;
  const nowB = previous[Math.min(today, previous.length) - 1]?.amount ?? 0;
  const la = monthLabel(compare, 'MMM yyyy');
  const lb = compareLabel;
  const points = [
    ...current
      .filter(d => d.day <= today)
      .map(d => ({ x: String(d.day), series: la, value: d.amount })),
    ...previous.map(d => ({ x: String(d.day), series: lb, value: d.amount })),
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-3 gap-3 py-2">
        <Stat
          label={la}
          swatch={chartColors.assets}
          value={formatMoney(nowA)}
        />
        <Stat
          label={lb}
          swatch={chartColors.compare}
          value={formatMoney(nowB)}
        />
        <Stat
          label={t('Difference')}
          tone={
            nowA === nowB ? 'neutral' : nowA > nowB ? 'negative' : 'positive'
          }
          value={formatMoney(nowA - nowB, { sign: true })}
        />
      </div>
      {height > 120 && (
        <LineSeriesChart
          points={points}
          series={[la, lb]}
          colors={[chartColors.assets, chartColors.compare]}
          ariaLabel={t('Spending')}
          height={height - 70}
        />
      )}
    </div>
  );
}

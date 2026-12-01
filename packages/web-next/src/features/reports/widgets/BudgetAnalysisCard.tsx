import { useTranslation } from 'react-i18next';

import type { BudgetAnalysisWidget } from '@actual-app/core/types/models';

import { BarLineChart } from '#components/charts/BarLineChart';
import { chartColors } from '#components/charts/palette';
import { useBudgetAnalysis } from '#features/reports/useBudgetAnalysis';
import { useRange } from '#features/reports/useReportData';
import { formatMoney, monthLabel } from '#lib/format';

import { Stat } from './Stat';

export function BudgetAnalysisCard({
  meta,
  height,
}: {
  meta: BudgetAnalysisWidget['meta'];
  height: number;
}) {
  const { t } = useTranslation();
  const range = useRange(meta?.timeFrame);
  const { data = [] } = useBudgetAnalysis(
    range,
    meta?.showHiddenCategories ?? false,
  );
  const showCategories = meta?.balanceOnly !== true;
  const series = [t('Budgeted'), t('Spent')];
  // Desktop's headline: the latest balance, green when not negative.
  const balance = data.at(-1)?.balance ?? 0;
  return (
    <div className="flex h-full flex-col">
      <div className="py-2">
        <Stat
          label={t('Balance')}
          tone={balance >= 0 ? 'positive' : 'negative'}
          value={formatMoney(balance)}
        />
      </div>
      <BarLineChart
        ariaLabel={t('Budget analysis')}
        height={Math.max(120, height - 70)}
        showPoints={false}
        series={series}
        colors={[chartColors.assets, chartColors.expense]}
        bars={(showCategories ? data : []).flatMap(p => [
          {
            label: monthLabel(p.month, 'MMM'),
            series: series[0],
            value: p.budgeted,
          },
          {
            label: monthLabel(p.month, 'MMM'),
            series: series[1],
            value: p.spent,
          },
        ])}
        line={
          (meta?.showBalance ?? true) || !showCategories
            ? data.map(p => ({
                label: monthLabel(p.month, 'MMM'),
                value: p.balance,
              }))
            : undefined
        }
      />
    </div>
  );
}

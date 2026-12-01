import { Trans, useTranslation } from 'react-i18next';

import type { BudgetAnalysisWidget } from '@actual-app/core/types/models';

import { BarLineChart } from '#components/charts/BarLineChart';
import { chartColors } from '#components/charts/palette';
import { cn } from '#components/ui/cn';
import { Card } from '#features/reports/Card';
import { useEarliestMonth } from '#features/reports/dashboard';
import { changeText, numberTone } from '#features/reports/numberTone';
import { RangePicker } from '#features/reports/RangePicker';
import { ReportShell } from '#features/reports/ReportShell';
import { useBudgetAnalysis } from '#features/reports/useBudgetAnalysis';
import { useRange } from '#features/reports/useReportData';
import { useWidgetState } from '#features/reports/useWidgetState';
import { Stat } from '#features/reports/widgets/Stat';
import { formatMoney, monthLabel } from '#lib/format';

type Meta = NonNullable<BudgetAnalysisWidget['meta']>;

export function BudgetAnalysisReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const { meta, update, save, dirty } = useWidgetState<Meta>(widgetId, {
    showBalance: true,
    graphType: 'Bar',
  });
  const { data: earliest = '' } = useEarliestMonth();
  const range = useRange(meta.timeFrame);
  const { data = [] } = useBudgetAnalysis(
    range,
    meta.showHiddenCategories ?? false,
  );
  // Desktop's "Show categories": the budgeted and spent series.
  const showCategories = meta.balanceOnly !== true;
  const totals = data.reduce(
    (a, p) => ({ budgeted: a.budgeted + p.budgeted, spent: a.spent + p.spent }),
    { budgeted: 0, spent: 0 },
  );
  const series = [t('Budgeted'), t('Spent')];
  const csv = () => {
    const rows = [
      [t('Month'), t('Budgeted'), t('Spent'), t('Balance')],
      ...data.map(p => [
        p.month,
        (p.budgeted / 100).toFixed(2),
        (p.spent / 100).toFixed(2),
        (p.balance / 100).toFixed(2),
      ]),
    ];
    void globalThis.Actual.saveFile(
      rows.map(r => r.join(',')).join('\n'),
      'budget-analysis.csv',
      t('Export as CSV'),
    );
  };
  return (
    <ReportShell
      title={meta.name || t('Budget analysis')}
      onSaveWidget={save}
      dirty={dirty}
      filters={
        <RangePicker
          value={meta.timeFrame}
          range={range}
          earliest={earliest}
          onChange={timeFrame => update({ timeFrame })}
        />
      }
      actions={
        <>
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={meta.showBalance ?? true}
              onChange={e => update({ showBalance: e.target.checked })}
              className="size-4 accent-[var(--color-primary)]"
            />
            <Trans>Show balance</Trans>
          </label>
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={showCategories}
              onChange={e => update({ balanceOnly: !e.target.checked })}
              className="size-4 accent-[var(--color-primary)]"
            />
            <Trans>Show categories</Trans>
          </label>
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={meta.showHiddenCategories ?? false}
              onChange={e => update({ showHiddenCategories: e.target.checked })}
              className="size-4 accent-[var(--color-primary)]"
            />
            <Trans>Show hidden categories</Trans>
          </label>
          <button
            type="button"
            onClick={csv}
            className="h-8 rounded-lg bg-primary-soft px-3 text-[13px] font-semibold text-primary"
          >
            {t('Export as CSV')}
          </button>
        </>
      }
    >
      <Card>
        <div className="mb-4 grid max-w-xl grid-cols-3 gap-4">
          <Stat
            label={t('Budgeted')}
            swatch={chartColors.assets}
            value={formatMoney(totals.budgeted)}
          />
          <Stat
            label={t('Spent')}
            swatch={chartColors.expense}
            value={formatMoney(totals.spent)}
          />
          <Stat
            label={t('Difference')}
            tone={numberTone(totals.budgeted + totals.spent)}
            value={changeText(totals.budgeted + totals.spent)}
          />
        </div>
        <BarLineChart
          ariaLabel={t('Budget analysis')}
          height={380}
          series={series}
          colors={[chartColors.assets, chartColors.expense]}
          bars={
            showCategories
              ? data.flatMap(p => [
                  {
                    label: monthLabel(p.month, 'MMM yy'),
                    series: series[0],
                    value: p.budgeted,
                  },
                  {
                    label: monthLabel(p.month, 'MMM yy'),
                    series: series[1],
                    value: p.spent,
                  },
                ])
              : []
          }
          line={
            (meta.showBalance ?? true) || !showCategories
              ? data.map(p => ({
                  label: monthLabel(p.month, 'MMM yy'),
                  value: p.balance,
                }))
              : undefined
          }
        />
        <p className={cn('mt-2 text-[12px] text-ink-muted')}>
          {t(
            'Totals across your expense categories each month; the line shows their combined balance.',
          )}
        </p>
      </Card>
    </ReportShell>
  );
}

import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { chartColors } from '#components/charts/palette';
import { useCrossover } from '#features/reports/calc/useCalc';
import { useCrossoverParams } from '#features/reports/calc/useCrossoverParams';
import type { CrossoverMeta } from '#features/reports/calc/useCrossoverParams';
import { Card } from '#features/reports/Card';
import { CheckList } from '#features/reports/CheckList';
import { useEarliestMonth } from '#features/reports/dashboard';
import { presetTimeFrame, RANGE_PRESETS } from '#features/reports/range';
import { RangePicker } from '#features/reports/RangePicker';
import { ReportShell } from '#features/reports/ReportShell';
import { useRange } from '#features/reports/useReportData';
import { useWidgetState } from '#features/reports/useWidgetState';
import { Stat } from '#features/reports/widgets/Stat';
import { useAccounts, useCategories } from '#lib/data';
import { formatMoney, parseMoney } from '#lib/format';

export function CrossoverReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const { meta, update, save, dirty } = useWidgetState<CrossoverMeta>(
    widgetId,
    { timeFrame: presetTimeFrame(RANGE_PRESETS.find(p => p.id === 'full')!) },
  );
  const { data: earliest = '' } = useEarliestMonth();
  const { data: cats } = useCategories();
  const { data: accounts = [] } = useAccounts();
  const range = useRange(meta.timeFrame);
  const params = useCrossoverParams(meta);
  const { data } = useCrossover(range, params);
  const field =
    'h-8 w-full rounded-lg border border-line-strong bg-canvas px-2 text-[13px]';
  const lines = [t('Investment income'), t('Expenses')];
  const points = (data?.graphData.data ?? []).flatMap(d => [
    { x: d.x, series: lines[0], value: Math.round(d.investmentIncome) },
    {
      x: d.x,
      series: lines[1],
      value: Math.round(d.adjustedExpenses ?? d.expenses),
    },
  ]);
  const row = (label: string, control: ReactNode) => (
    <label className="block space-y-1">
      <span className="block text-[12px] font-semibold text-ink-muted">
        {label}
      </span>
      {control}
    </label>
  );
  return (
    <ReportShell
      title={meta.name || t('Crossover point')}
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
    >
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit space-y-3">
          {row(
            t('Expense categories'),
            <CheckList
              label={t('categories')}
              items={(cats?.list ?? []).filter(
                c => !c.is_income && (meta.showHiddenCategories || !c.hidden),
              )}
              selected={params?.expenseCategoryIds ?? []}
              onChange={expenseCategoryIds => update({ expenseCategoryIds })}
            />,
          )}
          {row(
            t('Income accounts'),
            <CheckList
              label={t('accounts')}
              items={accounts}
              selected={params?.incomeAccountIds ?? []}
              onChange={incomeAccountIds => update({ incomeAccountIds })}
            />,
          )}
          {row(
            t('Safe withdrawal rate (%)'),
            <input
              type="number"
              step="0.1"
              min={0.1}
              className={field}
              value={((meta.safeWithdrawalRate ?? 0.04) * 100).toFixed(1)}
              onChange={e =>
                update({ safeWithdrawalRate: Number(e.target.value) / 100 })
              }
            />,
          )}
          {row(
            t('Expense projection'),
            <select
              className={field}
              value={meta.projectionType ?? 'hampel'}
              onChange={e =>
                update({
                  projectionType: e.target
                    .value as CrossoverMeta['projectionType'],
                })
              }
            >
              <option value="hampel">
                <Trans>Hampel filtered median</Trans>
              </option>
              <option value="median">
                <Trans>Median</Trans>
              </option>
              <option value="mean">
                <Trans>Mean</Trans>
              </option>
            </select>,
          )}
          {row(
            t('Target income (% of expenses)'),
            <input
              type="number"
              min={1}
              className={field}
              value={Math.round((meta.expenseAdjustmentFactor ?? 1) * 100)}
              onChange={e =>
                update({
                  expenseAdjustmentFactor: Number(e.target.value) / 100,
                })
              }
            />,
          )}
          {row(
            t('Expected annual return (%)'),
            <input
              type="number"
              step="0.1"
              placeholder={t('Use historical')}
              className={field}
              value={
                meta.estimatedReturn != null
                  ? (meta.estimatedReturn * 100).toFixed(1)
                  : ''
              }
              onChange={e =>
                update({
                  estimatedReturn:
                    e.target.value === '' ? null : Number(e.target.value) / 100,
                })
              }
            />,
          )}
          {row(
            t('Expected monthly contribution'),
            <input
              inputMode="decimal"
              placeholder={t('Use historical')}
              className={field}
              defaultValue={
                meta.expectedContribution != null
                  ? (meta.expectedContribution / 100).toFixed(2)
                  : ''
              }
              onBlur={e =>
                update({
                  expectedContribution:
                    e.target.value === '' ? null : parseMoney(e.target.value),
                })
              }
            />,
          )}
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={!!meta.showHiddenCategories}
              onChange={e => update({ showHiddenCategories: e.target.checked })}
              className="size-4 accent-[var(--color-primary)]"
            />
            <Trans>Show hidden categories</Trans>
          </label>
        </Card>
        <div className="space-y-4">
          <Card>
            <div className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">
              <Stat
                label={t('Years to retire')}
                value={
                  data?.yearsToRetire != null
                    ? data.yearsToRetire.toFixed(1)
                    : t('N/A')
                }
              />
              <Stat
                label={t('Target nest egg')}
                value={
                  data?.targetNestEgg != null
                    ? formatMoney(Math.round(data.targetNestEgg))
                    : t('N/A')
                }
              />
              <Stat
                label={t('Target monthly income')}
                value={
                  data?.targetMonthlyIncome != null
                    ? formatMoney(Math.round(data.targetMonthlyIncome))
                    : t('N/A')
                }
              />
              <Stat
                label={t('Historical return')}
                value={
                  data?.historicalReturn != null
                    ? `${(data.historicalReturn * 100).toFixed(1)}%`
                    : t('N/A')
                }
              />
            </div>
            <LineSeriesChart
              ariaLabel={t('Crossover point')}
              height={380}
              series={lines}
              colors={[chartColors.income, chartColors.expense]}
              points={points}
            />
            {data?.graphData.crossoverXLabel && (
              <p className="mt-2 text-[13px]">
                {t('Projected crossover point: {{when}}', {
                  when: data.graphData.crossoverXLabel,
                })}
              </p>
            )}
          </Card>
          <Card>
            <h2 className="mb-1 font-bold">
              <Trans>What is the crossover point?</Trans>
            </h2>
            <p className="text-[13px] text-ink-muted">
              {t(
                'The crossover point is when the income your investments can safely provide each month covers your monthly expenses. It projects your selected accounts forward using their historical (or your expected) return and contributions.',
              )}
            </p>
          </Card>
        </div>
      </div>
    </ReportShell>
  );
}

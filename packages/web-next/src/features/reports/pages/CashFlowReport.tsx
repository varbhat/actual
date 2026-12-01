import { Trans, useTranslation } from 'react-i18next';

import type { CashFlowWidget } from '@actual-app/core/types/models';

import { CashFlowChart } from '#components/charts/CashFlowChart';
import { chartColors } from '#components/charts/palette';
import { FilterBar } from '#components/filters/FilterBar';
import { Card } from '#features/reports/Card';
import { useEarliestMonth } from '#features/reports/dashboard';
import { IncomeExpenseTable } from '#features/reports/IncomeExpenseTable';
import { changeText, numberTone } from '#features/reports/numberTone';
import { RangePicker } from '#features/reports/RangePicker';
import { ReportShell } from '#features/reports/ReportShell';
import { useCashFlow, useRange } from '#features/reports/useReportData';
import { useWidgetState } from '#features/reports/useWidgetState';
import { Stat } from '#features/reports/widgets/Stat';
import { formatMoney } from '#lib/format';

type Meta = NonNullable<CashFlowWidget['meta']>;

export function CashFlowReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const { meta, update, save, dirty } = useWidgetState<Meta>(widgetId, {
    conditions: [],
    conditionsOp: 'and',
    showBalance: true,
  });
  const { data: earliest = '' } = useEarliestMonth();
  const range = useRange(meta.timeFrame);
  const { data = [] } = useCashFlow(range, meta);
  const income = data.reduce((s, d) => s + d.income, 0);
  const expense = data.reduce((s, d) => s + d.expense, 0);
  const transfers = data.reduce((s, d) => s + d.transfers, 0);
  return (
    <ReportShell
      title={meta.name || t('Cash flow')}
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
        <label className="flex items-center gap-2 text-[13px]">
          <input
            type="checkbox"
            checked={meta.showBalance ?? true}
            onChange={e => update({ showBalance: e.target.checked })}
            className="size-4 accent-[var(--color-primary)]"
          />
          <Trans>Show balance</Trans>
        </label>
      }
    >
      <Card>
        <div className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat
            label={t('Income')}
            swatch={chartColors.income}
            value={formatMoney(income)}
          />
          <Stat
            label={t('Expenses')}
            swatch={chartColors.expense}
            value={formatMoney(expense)}
          />
          <Stat
            label={t('Transfers')}
            swatch={chartColors.transfers}
            value={formatMoney(transfers)}
          />
          <Stat
            label={t('Net')}
            tone={numberTone(income + expense + transfers)}
            value={changeText(income + expense + transfers)}
          />
        </div>
        <CashFlowChart
          data={data}
          height={360}
          showBalance={meta.showBalance ?? true}
        />
      </Card>
      <Card className="p-0">
        <h2 className="px-5 pt-4 pb-2 font-bold">
          <Trans>Income v expense</Trans>
        </h2>
        <IncomeExpenseTable range={range} filter={meta} />
      </Card>
    </ReportShell>
  );
}

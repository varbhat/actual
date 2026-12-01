import { useTranslation } from 'react-i18next';

import type { CashFlowWidget } from '@actual-app/core/types/models';

import { CashFlowChart } from '#components/charts/CashFlowChart';
import { chartColors } from '#components/charts/palette';
import { changeText, numberTone } from '#features/reports/numberTone';
import { useCashFlow, useRange } from '#features/reports/useReportData';
import { formatMoney } from '#lib/format';

import { Stat } from './Stat';

export function CashFlowCard({
  meta,
  height,
}: {
  meta: CashFlowWidget['meta'];
  height: number;
}) {
  const { t } = useTranslation();
  const range = useRange(meta?.timeFrame);
  const { data = [] } = useCashFlow(range, meta ?? {});
  const income = data.reduce((s, d) => s + d.income, 0);
  const expense = data.reduce((s, d) => s + d.expense, 0);
  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-3 gap-3 py-2">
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
          label={t('Net')}
          tone={numberTone(income + expense)}
          value={changeText(income + expense)}
        />
      </div>
      {height > 120 && (
        <CashFlowChart
          data={data}
          height={height - 70}
          showBalance={meta?.showBalance ?? true}
          compact
        />
      )}
    </div>
  );
}

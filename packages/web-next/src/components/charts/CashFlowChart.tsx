import { useTranslation } from 'react-i18next';

import { monthLabel } from '#lib/format';

import { BarLineChart } from './BarLineChart';
import { chartColors } from './palette';

export type CashFlowDatum = {
  /** A month, or a day for short ranges. */
  month: string;
  income: number;
  expense: number;
  transfers: number;
  balance: number;
};

export function CashFlowChart({
  data,
  height,
  showBalance = true,
  compact = false,
}: {
  data: CashFlowDatum[];
  height?: number;
  showBalance?: boolean;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  // Points are days for short ranges (desktop's cash flow), else months.
  const label = (m: string) =>
    monthLabel(
      m,
      m.length === 10 ? 'MMM d' : data.length > 12 ? 'MM/yy' : 'MMM yy',
    );
  return (
    <BarLineChart
      ariaLabel={t('Cash flow')}
      height={height}
      showPoints={!compact}
      series={[t('Income'), t('Expenses'), t('Transfers')]}
      colors={[chartColors.income, chartColors.expense, chartColors.transfers]}
      bars={data.flatMap(d => [
        { label: label(d.month), series: t('Income'), value: d.income },
        { label: label(d.month), series: t('Expenses'), value: d.expense },
        { label: label(d.month), series: t('Transfers'), value: d.transfers },
      ])}
      line={
        showBalance
          ? data.map(d => ({ label: label(d.month), value: d.balance }))
          : undefined
      }
    />
  );
}

import { useTranslation } from 'react-i18next';

import { BarLineChart } from '#components/charts/BarLineChart';
import { ChartLegend } from '#components/charts/ChartLegend';
import { chartColors, seriesPalette } from '#components/charts/palette';

import type { MonteCarloRunDetailRow } from './monteCarloSimulation';

/** Money in (above zero) and out (below zero) per age for one run, like desktop's cashflow graph. */
export function CashflowChart({
  rows,
  startAge,
}: {
  rows: MonteCarloRunDetailRow[];
  startAge: number;
}) {
  const { t } = useTranslation();
  const s = {
    income: t('Income'),
    pots: t('From pots'),
    spent: t('Spent'),
    contributions: t('Contributions'),
    tax: t('Tax'),
    fees: t('Fees'),
  };
  const colors = [
    seriesPalette[2],
    seriesPalette[0],
    chartColors.debts,
    seriesPalette[1],
    seriesPalette[3],
    '#9a978f',
  ];
  const series = Object.values(s);
  return (
    <div>
      <BarLineChart
        ariaLabel={t('Cashflow')}
        height={320}
        series={series}
        colors={colors}
        bars={rows.flatMap(row => {
          const label = String(startAge + row.year - 1);
          return [
            { label, series: s.income, value: row.income },
            {
              label,
              series: s.pots,
              value: row.withdrawal + row.lumpSumWithdrawal,
            },
            { label, series: s.spent, value: -row.spent },
            { label, series: s.contributions, value: -row.contributions },
            {
              label,
              series: s.tax,
              value: -(row.taxPaid + row.incomeTax + row.lumpSumTax),
            },
            { label, series: s.fees, value: -row.feesPaid },
          ];
        })}
      />
      <ChartLegend
        items={series.map((label, i) => ({ label, color: colors[i] }))}
      />
    </div>
  );
}

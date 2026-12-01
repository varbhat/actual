import { useTranslation } from 'react-i18next';

import { monthLabel } from '#lib/format';

import { BarLineChart } from './BarLineChart';
import { chartColors } from './palette';

export type NetWorthDatum = {
  month: string;
  /** Preformatted label for non-monthly points. */
  label?: string;
  assets: number;
  debts: number;
  net: number;
};

/** YNAB-style net worth: asset (blue) and debt (red) bars with a net worth line. */
export function NetWorthChart({
  data,
  height,
  compact = false,
}: {
  data: NetWorthDatum[];
  height?: number;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  const fmt = data.length > 12 ? 'MM/yy' : 'MMM yy';
  const label = (d: NetWorthDatum) => d.label ?? monthLabel(d.month, fmt);
  return (
    <BarLineChart
      ariaLabel={t('Net worth')}
      lineLabel={t('Net worth')}
      height={height}
      showPoints={!compact}
      series={[t('Assets'), t('Debts')]}
      colors={[chartColors.assets, chartColors.debts]}
      bars={data.flatMap(d => [
        { label: label(d), series: t('Assets'), value: d.assets },
        { label: label(d), series: t('Debts'), value: d.debts },
      ])}
      line={data.map(d => ({ label: label(d), value: d.net }))}
    />
  );
}

import { useTranslation } from 'react-i18next';

import type { NetWorthWidget } from '@actual-app/core/types/models';

import { NetWorthChart } from '#components/charts/NetWorthChart';
import { chartColors } from '#components/charts/palette';
import { changeText, numberTone } from '#features/reports/numberTone';
import { useNetWorth, useRange } from '#features/reports/useReportData';
import { formatMoney } from '#lib/format';

import { Stat } from './Stat';

export function NetWorthCard({
  meta,
  height,
}: {
  meta: NetWorthWidget['meta'];
  height: number;
}) {
  const { t } = useTranslation();
  const range = useRange(meta?.timeFrame);
  const { data = [] } = useNetWorth(
    range,
    meta ?? {},
    meta?.interval ??
      (meta?.timeFrame?.mode === 'lastMonth' ? 'Weekly' : 'Monthly'),
  );
  const last = data.at(-1);
  const first = data[0];
  const change = last && first ? last.net - first.net : 0;
  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-3 gap-3 py-2">
        <Stat label={t('Net worth')} value={formatMoney(last?.net ?? 0)} />
        <Stat
          label={t('Assets')}
          swatch={chartColors.assets}
          value={formatMoney(last?.assets ?? 0)}
        />
        <Stat
          label={t('Change')}
          tone={numberTone(change)}
          value={changeText(change)}
        />
      </div>
      {height > 120 && (
        <NetWorthChart data={data} height={height - 70} compact />
      )}
    </div>
  );
}

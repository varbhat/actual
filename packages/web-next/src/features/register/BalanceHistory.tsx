import { useTranslation } from 'react-i18next';

// Account balance over the last 12 months (Actual's BalanceHistoryGraph).
import * as monthUtils from '@actual-app/core/shared/months';
import { useQuery } from '@tanstack/react-query';

import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { chartColors } from '#components/charts/palette';
import { q, runQuery } from '#lib/backend';
import { monthLabel } from '#lib/format';

export function BalanceHistory({ accountId }: { accountId: string }) {
  const { t } = useTranslation();
  const end = monthUtils.currentMonth();
  const start = monthUtils.subMonths(end, 11);
  const { data = [] } = useQuery({
    queryKey: ['transactions', 'balance-history', accountId],
    queryFn: async () => {
      const [before, months] = await Promise.all([
        runQuery<number>(
          q('transactions')
            .filter({ account: accountId, date: { $lt: start + '-01' } })
            .calculate({ $sum: '$amount' }),
        ),
        runQuery<Array<{ month: string; amount: number }>>(
          q('transactions')
            .filter({ account: accountId, date: { $gte: start + '-01' } })
            .groupBy({ $month: '$date' })
            .select([
              { month: { $month: '$date' } },
              { amount: { $sum: '$amount' } },
            ]),
        ),
      ]);
      const byMonth = new Map(months.map(m => [m.month, m.amount]));
      let running = before ?? 0;
      return monthUtils.rangeInclusive(start, end).map(m => {
        running += byMonth.get(m) ?? 0;
        return {
          x: monthLabel(m, 'MMM yy'),
          series: t('Balance'),
          value: running,
        };
      });
    },
  });
  return (
    <div className="border-b border-line px-6 py-2">
      <LineSeriesChart
        points={data}
        series={[t('Balance')]}
        colors={[chartColors.assets]}
        ariaLabel={t('Balance history')}
        height={140}
      />
    </div>
  );
}

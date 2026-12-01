import type { ReactElement } from 'react';
import { useState } from 'react';
import { Trans } from 'react-i18next';

// "Activity" popover: the transactions behind a category's spent amount.
import * as monthUtils from '@actual-app/core/shared/months';
import type { CategoryEntity } from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { Button } from '#components/ui/Button';
import { Popover } from '#components/ui/Popover';
import { q, runQuery } from '#lib/backend';
import { formatMoney } from '#lib/format';

type Row = {
  id: string;
  date: string;
  amount: number;
  notes: string | null;
  payee: string | null;
  account: string | null;
};

export function ActivityPopover({
  month,
  category,
  children,
}: {
  month: string;
  category: CategoryEntity;
  children: ReactElement;
}) {
  const navigate = useNavigate();
  const [opened, setOpened] = useState(false);
  const { data: rows = [], isFetching } = useQuery({
    queryKey: ['transactions', 'activity', category.id, month],
    enabled: opened,
    queryFn: () =>
      runQuery<Row[]>(
        q('transactions')
          .filter({
            category: category.id,
            date: {
              $gte: monthUtils.firstDayOfMonth(month),
              $lte: monthUtils.lastDayOfMonth(month),
            },
          })
          .options({ splits: 'inline' })
          .select([
            'id',
            'date',
            'amount',
            'notes',
            { payee: 'payee.name' },
            { account: 'account.name' },
          ])
          .orderBy({ date: 'desc' }),
      ),
  });
  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      width={520}
      position="bottom"
      target={<span onClick={() => setOpened(o => !o)}>{children}</span>}
    >
      <div className="mb-2">
        <div className="text-[15px] font-bold">
          <Trans>Activity</Trans>
        </div>
        <div className="text-[12px] text-ink-muted">{category.name}</div>
      </div>
      <div className="max-h-72 overflow-y-auto">
        <table className="w-full text-[13px]">
          <thead className="text-[11px] tracking-[0.06em] text-ink-muted uppercase">
            <tr className="border-b border-line">
              <th className="py-1.5 text-left font-semibold">
                <Trans>Account</Trans>
              </th>
              <th className="text-left font-semibold">
                <Trans>Date</Trans>
              </th>
              <th className="text-left font-semibold">
                <Trans>Payee</Trans>
              </th>
              <th className="text-left font-semibold">
                <Trans>Notes</Trans>
              </th>
              <th className="text-right font-semibold">
                <Trans>Amount</Trans>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} className="border-b border-line">
                <td className="max-w-28 truncate py-1.5 pr-2">
                  {r.account ?? ''}
                </td>
                <td className="pr-2 whitespace-nowrap">{r.date}</td>
                <td className="max-w-32 truncate pr-2">{r.payee ?? ''}</td>
                <td className="max-w-32 truncate pr-2 text-ink-muted">
                  {r.notes}
                </td>
                <td className="text-right tabular-nums">
                  <span className="privacy-blur">{formatMoney(r.amount)}</span>
                </td>
              </tr>
            ))}
            {!isFetching && rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-4 text-center text-ink-muted">
                  <Trans>No transactions this month.</Trans>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <Button
          onClick={() => {
            setOpened(false);
            void navigate({
              to: '/accounts',
              search: { category: category.id, month },
            });
          }}
        >
          <Trans>View in register</Trans>
        </Button>
        <Button variant="primary" onClick={() => setOpened(false)}>
          <Trans>Close</Trans>
        </Button>
      </div>
    </Popover>
  );
}

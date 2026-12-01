import { Trans } from 'react-i18next';

import { q } from '@actual-app/core/shared/query';
import type { TransactionEntity } from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';

import { useNameLookups } from '#features/rules/useNameLookups';
import { runQuery } from '#lib/backend';
import { formatMoney } from '#lib/format';

/** On-budget transactions of one day (Calendar report). */
export function DayTransactions({ day }: { day: string }) {
  const names = useNameLookups();
  const { data: txns, isPending } = useQuery({
    queryKey: ['transactions', 'calendar-day', day],
    queryFn: () =>
      runQuery<TransactionEntity[]>(
        q('transactions')
          .filter({ date: day, 'account.offbudget': false })
          .select('*'),
      ),
  });
  if (!isPending && !txns?.length) {
    return (
      <p className="py-2 text-[14px] text-ink-muted">
        <Trans>No transactions</Trans>
      </p>
    );
  }
  return (
    <ul className="divide-y divide-line text-[14px]">
      {(txns ?? []).map(tx => (
        <li
          key={tx.id}
          className="flex items-center justify-between gap-3 py-2"
        >
          <span className="min-w-0">
            <span className="block truncate font-medium">
              {tx.payee ? names.payee(tx.payee) : '—'}
            </span>
            <span className="block truncate text-[12px] text-ink-muted">
              {tx.category
                ? names.category(tx.category)
                : names.account(tx.account)}
            </span>
          </span>
          <span
            className={`shrink-0 font-semibold tabular-nums ${tx.amount < 0 ? 'text-danger' : 'text-success'}`}
          >
            <span className="privacy-blur">{formatMoney(tx.amount)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

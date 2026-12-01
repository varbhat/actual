import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useNavigate } from '@tanstack/react-router';
import { Search } from 'lucide-react';

import { useLookups } from '#features/register/useLookups';
import { useRegister, useTransactionActions } from '#lib/transactions';
import type { AccountScope } from '#lib/transactions';
import { useFormatDate } from '#lib/useFormatDate';

import { ScheduledSection } from './ScheduledSection';
import { SelectionBar } from './SelectionBar';
import { TransactionCard } from './TransactionCard';
import { undoToast } from './undoToast';

/** Transactions as cards under date headers, with search and load-more. */
export function MobileTransactionList({
  scope,
  filters,
  showAccount,
  showReconciled = true,
  showBalance = false,
  scheduled,
  initialSearch,
}: {
  scope: AccountScope;
  /** Search to start with (e.g. "#tag" from the Tags page). */
  initialSearch?: string;
  filters?: Record<string, unknown>[];
  showAccount: boolean;
  showReconciled?: boolean;
  /** Running balance under each amount (single-account registers). */
  showBalance?: boolean;
  /** Show schedule previews: an account id, or null for all on-budget accounts. */
  scheduled?: string | null;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lookups = useLookups();
  const actions = useTransactionActions();
  const formatDate = useFormatDate();
  const [search, setSearch] = useState(initialSearch ?? '');
  const [limit, setLimit] = useState(100);
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const toggle = (id: string) =>
    setPicked(prev => {
      const n = new Set(prev ?? []);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n.size ? n : null;
    });
  const { data } = useRegister({
    scope,
    search,
    showReconciled,
    filters,
    limit,
  });
  const txs = data?.transactions ?? [];
  const byDate = new Map<string, typeof txs>();
  for (const tx of txs) {
    byDate.set(tx.date, [...(byDate.get(tx.date) ?? []), tx]);
  }
  return (
    <div className="pb-28">
      <div className="px-3 py-2">
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-faint" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('Search transactions')}
            aria-label={t('Search transactions')}
            className="h-10 w-full rounded-xl border border-line bg-canvas pr-3 pl-9 text-[15px] outline-none focus:border-primary"
          />
        </label>
      </div>
      {scheduled !== undefined && !search.trim() && !picked && (
        <ScheduledSection accountId={scheduled} lookups={lookups} />
      )}
      {[...byDate.entries()].map(([date, list]) => (
        <section key={date} className="mx-3 mb-3">
          <h3 className="px-1 pb-1 text-[12px] font-semibold text-ink-muted">
            {formatDate(date)}
          </h3>
          <div className="overflow-hidden rounded-2xl bg-card shadow-sm">
            {list.map(tx => (
              <TransactionCard
                key={tx.id}
                tx={tx}
                lookups={lookups}
                showAccount={showAccount}
                balance={
                  showBalance ? data?.balanceById?.get(tx.id) : undefined
                }
                selecting={!!picked}
                selected={!!picked?.has(tx.id)}
                onLongPress={() => toggle(tx.id)}
                onDelete={
                  tx.reconciled
                    ? undefined
                    : () =>
                        void actions.remove
                          .mutateAsync({
                            all: data?.flat ?? [],
                            ids: [tx.id],
                          })
                          .then(() =>
                            undoToast(t('Transaction deleted'), t('Undo')),
                          )
                }
                onOpen={() =>
                  picked
                    ? toggle(tx.id)
                    : void navigate({
                        to: '/transactions/$transactionId',
                        params: { transactionId: tx.id },
                        search: {},
                      })
                }
              />
            ))}
          </div>
        </section>
      ))}
      {txs.length === 0 && (
        <p className="py-16 text-center text-ink-muted">
          <Trans>No transactions</Trans>
        </p>
      )}
      {data && data.totalCount > txs.length && (
        <button
          type="button"
          onClick={() => setLimit(l => l + 100)}
          className="mx-auto block rounded-xl bg-primary-soft px-4 py-2 font-semibold text-primary"
        >
          <Trans>Load more</Trans>
        </button>
      )}
      {picked && (
        <SelectionBar
          selected={txs.filter(x => picked.has(x.id))}
          all={data?.flat ?? []}
          onDone={() => setPicked(null)}
        />
      )}
    </div>
  );
}

import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { RuleConditionEntity } from '@actual-app/core/types/models';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { EllipsisVertical } from 'lucide-react';

import { useSyncAccounts } from '#features/banksync/useBankSync';
import { AccountNotesDialog } from '#features/register/AccountNotesDialog';
import { CloseAccountDialog } from '#features/register/CloseAccountDialog';
import type { ViewOptions } from '#features/register/ViewMenu';
import { runQuery, send } from '#lib/backend';
import { useAccounts } from '#lib/data';
import { formatMoney } from '#lib/format';
import { useSyncedPref } from '#lib/prefs';
import { registerQuery, useAccountTotals } from '#lib/transactions';
import { useLocalState } from '#lib/ui-state';

import { MobileHeader } from './MobileHeader';
import { MobileTransactionList } from './MobileTransactionList';
import { PullToRefresh } from './PullToRefresh';
import { ReconcileSheet } from './ReconcileSheet';
import { RegisterMenuSheet } from './RegisterMenuSheet';
import { RenameAccountSheet } from './RenameAccountSheet';

/** YNAB app account register: Working balance + Cleared/Uncleared, cards, ⋮ menu. */
export function MobileRegister({
  accountId,
  initialSearch,
  conditions,
}: {
  accountId: string | null;
  initialSearch?: string;
  /** Drill-down filter (reports, budget Spent) as rule conditions. */
  conditions?: RuleConditionEntity[];
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: accounts = [] } = useAccounts();
  const scope = accountId ?? 'all';
  const account = accountId
    ? accounts.find(a => a.id === accountId)
    : undefined;
  // Same per-view setting as the desktop register's View menu.
  const [view, setView] = useLocalState<ViewOptions>(`register-view-${scope}`, {
    showReconciled: true,
    showBalance: !!accountId,
    showCleared: true,
  });
  // Desktop mobile's per-account synced pref (AccountMenuModal), off by default.
  const [showBalances, setShowBalances] = useSyncedPref(
    `show-balances-${accountId ?? ''}`,
  );
  const [menu, setMenu] = useState(false);
  const [reconciling, setReconciling] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [notes, setNotes] = useState(false);
  const [closing, setClosing] = useState(false);
  const sync = useSyncAccounts();
  // Conditions → AQL via loot-core, like the desktop register.
  const { data: filters } = useQuery({
    queryKey: ['register-filters', conditions],
    enabled: !!conditions?.length,
    queryFn: async () => {
      const { filters: list } = (await send('make-filters-from-conditions', {
        conditions: conditions ?? [],
      })) as { filters: Record<string, unknown>[] };
      return [{ $and: list }];
    },
  });
  const { data: totals } = useAccountTotals(scope);
  // Desktop's "Filtered balance" when a drill-down filter or search is active.
  const filtering = !!conditions?.length || !!initialSearch;
  const { data: filteredTotal } = useQuery({
    queryKey: ['transactions', 'filtered-total', scope, initialSearch, filters],
    enabled: filtering && (!conditions?.length || !!filters),
    queryFn: () =>
      runQuery<number>(
        registerQuery({
          scope,
          search: initialSearch ?? '',
          showReconciled: view.showReconciled,
          filters: conditions?.length ? filters : [],
          limit: 0,
        }).calculate({ $sum: '$amount' }),
      ),
  });
  const virtual: Record<string, string> = {
    onbudget: t('On budget'),
    offbudget: t('Off budget'),
    uncategorized: t('Uncategorized'),
  };
  const name = account
    ? account.closed
      ? t('Closed: {{name}}', { name: account.name })
      : account.name
    : accountId
      ? (virtual[accountId] ?? t('All accounts'))
      : t('All accounts');
  const money = (v: number | undefined) => (
    <span className="privacy-blur">{formatMoney(v ?? 0)}</span>
  );
  return (
    <div className="flex h-full flex-col">
      <MobileHeader
        title={name}
        back
        actions={
          <button
            type="button"
            aria-label={t('More actions')}
            onClick={() => setMenu(true)}
            className="rounded-full p-2 hover:bg-shell-hover"
          >
            <EllipsisVertical className="size-5" />
          </button>
        }
      >
        <div className="mt-1 flex items-end justify-between gap-3 px-2 text-[12px] text-shell-muted">
          <div>
            <span className="block text-[22px] leading-tight font-bold text-shell-text tabular-nums">
              {money(filtering ? filteredTotal : totals?.balance)}
            </span>
            {filtering ? (
              <Trans>Filtered balance</Trans>
            ) : (
              <Trans>Working balance</Trans>
            )}
          </div>
          <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right">
            <dt>
              <Trans>Cleared</Trans>
            </dt>
            <dd className="text-shell-text tabular-nums">
              {money(totals?.cleared)}
            </dd>
            <dt>
              <Trans>Uncleared</Trans>
            </dt>
            <dd className="text-shell-text tabular-nums">
              {money(totals?.uncleared)}
            </dd>
          </dl>
        </div>
      </MobileHeader>
      {!!conditions?.length && (
        <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-2 text-[13px]">
          <span className="font-semibold">
            {conditions.length === 1
              ? t('Filtered (1 condition)')
              : t('Filtered ({{count}} conditions)', {
                  count: conditions.length,
                })}
          </span>
          <button
            type="button"
            className="font-semibold text-primary"
            onClick={() =>
              void navigate({ to: '/accounts', search: { all: true } })
            }
          >
            <Trans>Clear</Trans>
          </button>
        </div>
      )}
      <PullToRefresh>
        <MobileTransactionList
          scope={scope}
          initialSearch={initialSearch}
          filters={conditions?.length ? (filters ?? [{ id: null }]) : undefined}
          showAccount={!account}
          showReconciled={view.showReconciled}
          showBalance={!!account && !filtering && showBalances === 'true'}
          scheduled={
            filtering
              ? undefined
              : account
                ? account.closed
                  ? undefined
                  : account.id
                : !accountId || accountId === 'onbudget'
                  ? null
                  : undefined
          }
        />
      </PullToRefresh>
      <RegisterMenuSheet
        account={account}
        opened={menu}
        onClose={() => setMenu(false)}
        showReconciled={view.showReconciled}
        onToggleReconciled={() =>
          setView({ ...view, showReconciled: !view.showReconciled })
        }
        showBalance={showBalances === 'true'}
        onToggleBalance={() =>
          setShowBalances(showBalances === 'true' ? 'false' : 'true')
        }
        onReconcile={() => setReconciling(true)}
        onRename={() => setRenaming(true)}
        onNotes={() => setNotes(true)}
        onSync={() => account && sync.mutate([account])}
        onLink={() => void navigate({ to: '/bank-sync' })}
        onUnlink={async () => {
          if (!account) return;
          if (
            !window.confirm(
              t(
                'Unlink "{{name}}" from bank sync? Existing transactions stay.',
                { name: account.name },
              ),
            )
          ) {
            return;
          }
          await send('account-unlink', { id: account.id });
          await queryClient.invalidateQueries();
        }}
        onCloseAccount={() => setClosing(true)}
        onReopen={async () => {
          if (!account) return;
          await send('account-reopen', { id: account.id });
          await queryClient.invalidateQueries({ queryKey: ['accounts'] });
        }}
      />
      {account && (
        <>
          <ReconcileSheet
            account={account}
            opened={reconciling}
            onClose={() => setReconciling(false)}
          />
          {renaming && (
            <RenameAccountSheet
              account={account}
              opened
              onClose={() => setRenaming(false)}
            />
          )}
          <AccountNotesDialog
            id={`account-${account.id}`}
            opened={notes}
            onClose={() => setNotes(false)}
          />
          <CloseAccountDialog
            account={account}
            balance={totals?.balance ?? 0}
            opened={closing}
            onClose={() => setClosing(false)}
          />
        </>
      )}
    </div>
  );
}

// Transaction queries and mutations for the register. Mirrors desktop-client:
// grouped splits, the same account filters and search, and batch updates via
// loot-core's shared transaction helpers (so split/transfer logic is identical).
import * as monthUtils from '@actual-app/core/shared/months';
import type { Query } from '@actual-app/core/shared/query';
import {
  deleteTransaction,
  makeAsNonChildTransactions,
  realizeTempTransactions,
  ungroupTransaction,
  ungroupTransactions,
  updateTransaction,
} from '@actual-app/core/shared/transactions';
import {
  amountToInteger,
  currencyToAmount,
} from '@actual-app/core/shared/util';
import type { TransactionEntity } from '@actual-app/core/types/models';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { v4 as uuid } from 'uuid';

import { q, runQuery, send } from './backend';

export type AccountScope =
  | string
  | 'all'
  | 'onbudget'
  | 'offbudget'
  | 'closed'
  | 'uncategorized';

export function accountFilter(
  scope: AccountScope,
  field = 'account',
): Record<string, unknown> | null {
  switch (scope) {
    case 'all':
      return null;
    case 'onbudget':
      return {
        $and: [
          { [`${field}.offbudget`]: false },
          { [`${field}.closed`]: false },
        ],
      };
    case 'offbudget':
      return {
        $and: [
          { [`${field}.offbudget`]: true },
          { [`${field}.closed`]: false },
        ],
      };
    case 'closed':
      return { [`${field}.closed`]: true };
    case 'uncategorized':
      return {
        [`${field}.offbudget`]: false,
        category: null,
        is_parent: false,
        $or: [
          {
            'payee.transfer_acct.offbudget': true,
            'payee.transfer_acct': null,
          },
        ],
      };
    default:
      return { [field]: scope };
  }
}

export function searchFilter(search: string) {
  const escaped = search.replace(/[\\%?]/g, '\\$&');
  const amount = /\p{L}/u.test(search) ? null : currencyToAmount(search.trim());
  const ors: unknown[] = [
    amount != null && {
      amount: { $transform: '$abs', $eq: amountToInteger(amount) },
    },
  ].filter(Boolean);
  return {
    $or: {
      'payee.name': { $like: `%${escaped}%` },
      'payee.transfer_acct.name': { $like: `%${escaped}%` },
      notes: { $like: `%${escaped}%` },
      'category.name': { $like: `%${escaped}%` },
      'account.name': { $like: `%${escaped}%` },
      ...(ors.length ? { $or: ors } : {}),
    },
  };
}

export type RegisterOptions = {
  scope: AccountScope;
  search: string;
  showReconciled: boolean;
  /** AQL filter produced by the filter builder (`make-filters-from-conditions`). */
  filters?: Record<string, unknown>[];
  limit: number;
  /** Column sort from the register header; null keeps Actual's default order. */
  sort?: { field: string; dir: 'asc' | 'desc' } | null;
};

const SORT_PATHS: Record<string, string> = {
  date: 'date',
  account: 'account.name',
  payee: 'payee.name',
  category: 'category.name',
  notes: 'notes',
  payment: 'amount',
  deposit: 'amount',
};

export function registerQuery({
  scope,
  search,
  showReconciled,
  filters = [],
  sort,
}: RegisterOptions): Query {
  let query = q('transactions').options({ splits: 'grouped' });
  const af = accountFilter(scope);
  if (af) query = query.filter(af);
  if (!showReconciled) query = query.filter({ reconciled: { $eq: false } });
  if (search.trim()) query = query.filter(searchFilter(search.trim()));
  for (const f of filters) query = query.filter(f);
  if (sort) {
    // Payment sorts outflows first (most negative), deposit the reverse.
    const dir =
      sort.field === 'payment'
        ? sort.dir === 'desc'
          ? 'asc'
          : 'desc'
        : sort.dir;
    query = query.orderBy([
      { [SORT_PATHS[sort.field] ?? 'date']: dir },
      { date: 'desc' },
      { sort_order: 'desc' },
    ]);
  }
  return query;
}

export const txKeys = {
  register: (o: RegisterOptions) =>
    [
      'transactions',
      'payees',
      'categories',
      'accounts',
      'register',
      o,
    ] as const,
};

export function useRegister(options: RegisterOptions) {
  return useQuery({
    queryKey: txKeys.register(options),
    placeholderData: prev => prev,
    queryFn: async () => {
      const base = registerQuery(options);
      const [grouped, totalCount, balances] = await Promise.all([
        runQuery<TransactionEntity[]>(base.select('*').limit(options.limit)),
        runQuery<number>(base.calculate({ $count: '$id' })),
        // Running balance (newest first): `$sumOver` sums from each row to the end.
        options.search ||
        options.filters?.length ||
        !options.scope ||
        options.scope === 'all'
          ? Promise.resolve(null)
          : runQuery<Array<{ id: string; sum: number }>>(
              base
                .options({ splits: 'none' })
                .select(['id', { sum: { $sumOver: '$amount' } }])
                .limit(options.limit),
            ).catch(() => null),
      ]);
      const balanceById = balances
        ? new Map(balances.map(r => [r.id, r.sum]))
        : null;
      return {
        transactions: grouped,
        flat: ungroupTransactions(grouped),
        totalCount,
        balanceById,
      };
    },
  });
}

export function useAccountTotals(scope: AccountScope) {
  return useQuery({
    queryKey: ['transactions', 'accounts', 'totals', scope],
    queryFn: async () => {
      let base = q('transactions').options({ splits: 'none' });
      const af = accountFilter(scope);
      if (af) base = base.filter(af);
      const [balance, cleared] = await Promise.all([
        runQuery<number>(base.calculate({ $sum: '$amount' })),
        runQuery<number>(
          base.filter({ cleared: true }).calculate({ $sum: '$amount' }),
        ),
      ]);
      return {
        balance: balance ?? 0,
        cleared: cleared ?? 0,
        uncleared: (balance ?? 0) - (cleared ?? 0),
      };
    },
  });
}

function useTxMutation<V>(fn: (v: V) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ['transactions'] }),
  });
}

export type NewTransaction = Partial<TransactionEntity> & { account: string };

export function useTransactionActions() {
  return {
    /** Saves an edited transaction (with its subtransactions) given the previous grouped list. */
    save: useTxMutation(
      async ({
        all,
        changed,
      }: {
        all: TransactionEntity[];
        changed: TransactionEntity;
      }) => {
        const { diff } = updateTransaction(all, changed);
        await send('transactions-batch-update', diff);
      },
    ),
    add: useTxMutation(
      async ({
        transaction,
        subtransactions,
      }: {
        transaction: NewTransaction;
        subtransactions?: Partial<TransactionEntity>[];
      }) => {
        const id = transaction.id ?? uuid();
        const parent = {
          date: monthUtils.currentDay(),
          amount: 0,
          cleared: false,
          ...transaction,
          id,
          is_parent: !!subtransactions?.length,
        } as TransactionEntity;
        const children = (subtransactions ?? []).map(
          (s, i) =>
            ({
              ...s,
              id: `${id}/${i}`,
              parent_id: id,
              is_child: true,
              account: parent.account,
              date: parent.date,
              cleared: parent.cleared,
            }) as TransactionEntity,
        );
        const realized = realizeTempTransactions([parent, ...children]);
        // Apply the user's rules to new transactions, as desktop-client does.
        const added = await Promise.all(
          realized.map(async t =>
            t.is_child
              ? t
              : ((await send('rules-run', {
                  transaction: t,
                })) as TransactionEntity),
          ),
        );
        await send('transactions-batch-update', { added });
      },
    ),
    remove: useTxMutation(
      async ({ all, ids }: { all: TransactionEntity[]; ids: string[] }) => {
        let list = all;
        const deleted: TransactionEntity[] = [];
        for (const id of ids) {
          const { data, diff } = deleteTransaction(list, id);
          list = data;
          deleted.push(...(diff.deleted as TransactionEntity[]));
        }
        await send('transactions-batch-update', { deleted });
      },
    ),
    update: useTxMutation(
      async (updated: Array<Partial<TransactionEntity> & { id: string }>) => {
        await send('transactions-batch-update', { updated });
      },
    ),
    /** Links two opposite transactions in different accounts as a transfer (desktop-client onSetTransfer). */
    makeTransfer: useTxMutation(async (ids: string[]) => {
      const [from, to] = await runQuery<TransactionEntity[]>(
        q('transactions')
          .filter({ id: { $oneof: ids } })
          .select('*'),
      );
      if (!from || !to) return;
      const [payees, accounts] = await Promise.all([
        runQuery<Array<{ id: string; transfer_acct: string | null }>>(
          q('payees')
            .filter({ transfer_acct: { $oneof: [from.account, to.account] } })
            .select(['id', 'transfer_acct']),
        ),
        runQuery<Array<{ id: string; offbudget: boolean }>>(
          q('accounts')
            .filter({ id: { $oneof: [from.account, to.account] } })
            .select(['id', 'offbudget']),
        ),
      ]);
      const payeeFor = (acct: string) =>
        payees.find(p => p.transfer_acct === acct)?.id;
      const off = (acct: string) =>
        !!accounts.find(a => a.id === acct)?.offbudget;
      const clearCategory = off(from.account) === off(to.account);
      await send('transactions-batch-update', {
        updated: [
          {
            ...from,
            ...(clearCategory ? { category: null } : {}),
            payee: payeeFor(to.account),
            transfer_id: to.id,
          },
          {
            ...to,
            ...(clearCategory ? { category: null } : {}),
            payee: payeeFor(from.account),
            transfer_id: from.id,
          },
        ],
        runTransfers: false,
      } as never);
    }),
    /** Turns split parents (or selected children) back into plain transactions. */
    unsplit: useTxMutation(async (ids: string[]) => {
      const grouped = await runQuery<TransactionEntity[]>(
        q('transactions')
          .filter({
            $or: [{ id: { $oneof: ids } }, { parent_id: { $oneof: ids } }],
          })
          .options({ splits: 'grouped' })
          .select('*'),
      );
      const changes: {
        updated: TransactionEntity[];
        deleted: TransactionEntity[];
      } = { updated: [], deleted: [] };
      for (const g of grouped.filter(t => t.is_parent)) {
        const all = ungroupTransaction(g);
        const [parent, ...children] = all;
        const chosen = ids.includes(parent.id)
          ? children
          : children.filter(c => ids.includes(c.id));
        if (!chosen.length) continue;
        const diff = makeAsNonChildTransactions(chosen, all);
        changes.updated.push(...(diff.updated as TransactionEntity[]));
        changes.deleted.push(...(diff.deleted as TransactionEntity[]));
      }
      await send('transactions-batch-update', changes);
    }),
    duplicate: useTxMutation(async (list: TransactionEntity[]) => {
      const added = list
        .filter(t => !t.is_child)
        .flatMap(t => {
          const id = uuid();
          const parent = {
            ...t,
            id,
            reconciled: false,
            cleared: false,
            subtransactions: undefined,
          } as TransactionEntity;
          const kids = (t.subtransactions ?? []).map(s => ({
            ...s,
            id: uuid(),
            parent_id: id,
            reconciled: false,
            cleared: false,
          }));
          return [parent, ...kids];
        });
      await send('transactions-batch-update', { added });
    }),
  };
}

export async function fetchTransactionsByIds(ids: string[]) {
  return runQuery<TransactionEntity[]>(
    q('transactions')
      .filter({ id: { $oneof: ids } })
      .options({ splits: 'grouped' })
      .select('*'),
  );
}

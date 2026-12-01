// Query hooks over loot-core. Every query key contains the names of the
// tables it reads, so `wireSyncInvalidation` refetches exactly what changed.
import type {
  AccountEntity,
  CategoryEntity,
  CategoryGroupEntity,
  PayeeEntity,
} from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';

import { q, runQuery, send } from './backend';

export const keys = {
  accounts: ['accounts'] as const,
  balances: ['transactions', 'accounts', 'balances'] as const,
  categories: ['categories', 'category_groups'] as const,
  payees: ['payees'] as const,
  budgetMonth: (type: string, month: string) =>
    [
      'zero_budgets',
      'reflect_budgets',
      'transactions',
      'categories',
      'category_groups',
      'budget',
      type,
      month,
    ] as const,
  bounds: [
    'zero_budgets',
    'reflect_budgets',
    'transactions',
    'bounds',
  ] as const,
  notes: (id: string) => ['notes', id] as const,
};

export function useAccounts() {
  return useQuery({
    queryKey: keys.accounts,
    queryFn: async (): Promise<AccountEntity[]> => send('accounts-get'),
  });
}

export type AccountBalance = {
  balance: number;
  cleared: number;
  uncleared: number;
};

export function useAccountBalances() {
  return useQuery({
    queryKey: keys.balances,
    queryFn: async () => {
      const base = q('transactions')
        .options({ splits: 'none' })
        .groupBy('account');
      const [all, cleared] = await Promise.all([
        runQuery<Array<{ account: string; amount: number }>>(
          base.select(['account', { amount: { $sum: '$amount' } }]),
        ),
        runQuery<Array<{ account: string; amount: number }>>(
          base
            .filter({ cleared: true })
            .select(['account', { amount: { $sum: '$amount' } }]),
        ),
      ]);
      const clearedBy = new Map(cleared.map(r => [r.account, r.amount]));
      const rows = all.map(r => ({
        account: r.account,
        balance: r.amount,
        cleared: clearedBy.get(r.account) ?? 0,
      }));
      const map = new Map<string, AccountBalance>();
      for (const row of rows) {
        const cleared = row.cleared ?? 0;
        map.set(row.account, {
          balance: row.balance,
          cleared,
          uncleared: row.balance - cleared,
        });
      }
      return map;
    },
  });
}

export type CategoriesData = {
  grouped: CategoryGroupEntity[];
  list: CategoryEntity[];
};

export function useCategories() {
  return useQuery({
    queryKey: keys.categories,
    queryFn: async (): Promise<CategoriesData> => send('get-categories'),
  });
}

export function usePayees() {
  return useQuery({
    queryKey: keys.payees,
    queryFn: async (): Promise<PayeeEntity[]> => send('payees-get'),
  });
}

export function useBudgetBounds() {
  return useQuery({
    queryKey: keys.bounds,
    queryFn: () => send('get-budget-bounds'),
  });
}

export function useNote(id: string | null | undefined) {
  return useQuery({
    queryKey: keys.notes(id ?? ''),
    enabled: !!id,
    queryFn: async () => {
      const rows = await runQuery<Array<{ note: string }>>(
        q('notes').filter({ id }).select('*'),
      );
      return rows[0]?.note ?? '';
    },
  });
}

export type AccountGroup = { id: string; name: string; sort_order: number };

export function useAccountGroups() {
  return useQuery({
    queryKey: ['account_groups', 'accounts'],
    queryFn: async (): Promise<AccountGroup[]> =>
      (await send('account-groups-get').catch(() => [])) as AccountGroup[],
  });
}

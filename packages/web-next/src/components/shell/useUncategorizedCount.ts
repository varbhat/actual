import { useQuery } from '@tanstack/react-query';

import { runQuery } from '#lib/backend';
import { registerQuery } from '#lib/transactions';

/** Transactions that still need a category (the Uncategorized view's rule). */
export function useUncategorizedCount() {
  return useQuery({
    // Under 'transactions' so it refreshes whenever transactions change.
    queryKey: ['transactions', 'uncategorized-count'],
    queryFn: () =>
      runQuery<number>(
        registerQuery({
          scope: 'uncategorized',
          search: '',
          showReconciled: true,
          filters: [],
          limit: 0,
        }).calculate({ $count: '$id' }),
      ),
  }).data;
}

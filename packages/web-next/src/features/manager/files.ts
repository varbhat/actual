import { useQuery } from '@tanstack/react-query';

import { send } from '#lib/backend';
import { budgetFileKeys } from '#lib/budget-file';

import { reconcileFiles } from './reconcileFiles';
import type { LocalBudget, RemoteBudget } from './reconcileFiles';

export type { BudgetFile, FileState } from './reconcileFiles';

/** Local budgets merged with the server's file list, like Actual's file selection. */
export function useBudgetFiles() {
  return useQuery({
    queryKey: budgetFileKeys.list,
    queryFn: async () => {
      const [local, remote] = await Promise.all([
        send('get-budgets') as Promise<LocalBudget[]>,
        (send('get-remote-files') as Promise<RemoteBudget[] | null>).catch(
          () => null,
        ),
      ]);
      return reconcileFiles(local, remote);
    },
  });
}

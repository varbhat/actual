// Opening, closing and listing budget files.
import type { QueryClient } from '@tanstack/react-query';

import { send } from './backend';

export const budgetFileKeys = {
  metadata: ['budget-file', 'metadata'] as const,
  list: ['budget-file', 'list'] as const,
};

/** Metadata prefs of the open budget, or null when none is open. */
export async function getOpenBudget() {
  const prefs = await send('load-prefs');
  return prefs?.id ? prefs : null;
}

/**
 * Makes sure a budget is open, reopening the last one on a fresh page load
 * (as desktop-client's App does). Returns null if there is nothing to open.
 */
export async function ensureBudgetOpen(queryClient: QueryClient) {
  return queryClient.fetchQuery({
    queryKey: budgetFileKeys.metadata,
    queryFn: async () => {
      const open = await getOpenBudget();
      if (open) return open;
      const lastId = await send('get-last-opened-backup');
      if (!lastId) return null;
      const { error } = await send('load-budget', { id: lastId });
      return error ? null : getOpenBudget();
    },
  });
}

export async function openBudget(queryClient: QueryClient, id: string) {
  const { error } = await send('load-budget', { id });
  if (error) throw new Error(String(error));
  queryClient.clear();
}

export async function closeBudget(queryClient: QueryClient) {
  await send('close-budget');
  queryClient.clear();
}

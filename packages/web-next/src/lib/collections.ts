// TanStack DB collections backed by loot-core. Each collection's query key
// begins with the backing table name so `wireSyncInvalidation` refreshes it.
import type { AccountEntity } from '@actual-app/core/types/models';
import { queryCollectionOptions } from '@tanstack/query-db-collection';
import { createCollection } from '@tanstack/react-db';
import type { QueryClient } from '@tanstack/react-query';

import { send } from './backend';

export function createCollections(queryClient: QueryClient) {
  const accounts = createCollection(
    queryCollectionOptions<AccountEntity>({
      queryKey: ['accounts'],
      queryFn: () => send('accounts-get'),
      queryClient,
      getKey: account => account.id,
    }),
  );
  return { accounts };
}

export type Collections = ReturnType<typeof createCollections>;

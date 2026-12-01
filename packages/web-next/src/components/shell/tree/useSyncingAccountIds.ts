import type { AccountEntity } from '@actual-app/core/types/models';
import { useMutationState } from '@tanstack/react-query';

/** Ids of accounts in a running bank-sync mutation (features/banksync/useBankSync). */
export function useSyncingAccountIds(): Set<string> {
  const pending = useMutationState({
    filters: { mutationKey: ['bank-sync'], status: 'pending' },
    select: m => (m.state.variables as AccountEntity[] | undefined) ?? [],
  });
  return new Set(pending.flat().map(a => a.id));
}

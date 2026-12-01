import type { PayeeEntity } from '@actual-app/core/types/models';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { send } from '#lib/backend';
import { useSyncedPref } from '#lib/prefs';

/** Global category learning (synced pref, on unless set to "false"). */
export function useLearnCategoriesEnabled() {
  const [learnCategories = 'true'] = useSyncedPref('learn-categories');
  return String(learnCategories) === 'true';
}

export function usePayeeRuleCounts() {
  return useQuery({
    queryKey: ['rules', 'payees', 'rule-counts'],
    queryFn: async () => {
      const counts = (await send('payees-get-rule-counts')) as
        | Record<string, number>
        | Map<string, number>;
      return counts instanceof Map
        ? counts
        : new Map(Object.entries(counts ?? {}));
    },
  });
}

export function usePayeeActions() {
  const queryClient = useQueryClient();
  const done = () => queryClient.invalidateQueries({ queryKey: ['payees'] });
  return {
    update: useMutation({
      mutationFn: (updated: Array<Partial<PayeeEntity> & { id: string }>) =>
        send('payees-batch-change', { updated } as never),
      onSettled: done,
    }),
    remove: useMutation({
      mutationFn: (ids: string[]) =>
        send('payees-batch-change', {
          deleted: ids.map(id => ({ id })),
        } as never),
      onSettled: done,
    }),
    merge: useMutation({
      mutationFn: (v: { targetId: string; mergeIds: string[] }) =>
        send('payees-merge', v),
      onSettled: done,
    }),
  };
}

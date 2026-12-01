import { useQuery, useQueryClient } from '@tanstack/react-query';

import { q, runQuery, send } from '#lib/backend';

export type CleanupGroup = { id: string; name: string };

/** Named cleanup groups (end-of-month cleanup "sources/sinks"). */
export function useCleanupGroups() {
  const queryClient = useQueryClient();
  const { data: groups = [], isPending: loading } = useQuery({
    queryKey: ['cleanup_groups'],
    queryFn: async () => {
      const rows = await runQuery<Array<{ id: unknown; name: unknown }>>(
        q('cleanup_groups').filter({ tombstone: false }).select(['id', 'name']),
      );
      return (Array.isArray(rows) ? rows : []).flatMap(row =>
        typeof row.id === 'string' && typeof row.name === 'string'
          ? [{ id: row.id, name: row.name }]
          : [],
      );
    },
  });
  async function createGroup(name: string) {
    const { id } = await send('budget/create-cleanup-group', { name });
    await queryClient.invalidateQueries({ queryKey: ['cleanup_groups'] });
    return id;
  }
  return { groups, loading, createGroup };
}

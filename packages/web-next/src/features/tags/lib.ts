import type { TagEntity } from '@actual-app/core/types/models';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { send } from '#lib/backend';

export const TAG_COLORS = [
  '#e5484d',
  '#f76b15',
  '#f5cd2e',
  '#46a758',
  '#3e9bfd',
  '#8e4ec6',
  '#d6409f',
  '#8d8d86',
];

export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: async () => (await send('tags-get')) as TagEntity[],
  });
}

export function useTagActions() {
  const queryClient = useQueryClient();
  const onSettled = () => queryClient.invalidateQueries({ queryKey: ['tags'] });
  return {
    create: useMutation({
      mutationFn: (v: Omit<TagEntity, 'id'>) => send('tags-create', v),
      onSettled,
    }),
    update: useMutation({
      mutationFn: (v: Partial<TagEntity> & { id: string }) =>
        send('tags-update', v),
      onSettled,
    }),
    rename: useMutation({
      mutationFn: (v: { id: string; tag: string }) => send('tags-rename', v),
      onSettled,
    }),
    setHidden: useMutation({
      mutationFn: (v: { ids: string[]; hidden: boolean }) =>
        Promise.all(
          v.ids.map(id => send('tags-update', { id, hidden: v.hidden })),
        ),
      onSettled,
    }),
    remove: useMutation({
      mutationFn: (ids: string[]) => send('tags-delete-all', ids as never),
      onSettled,
    }),
    discover: useMutation({
      mutationFn: () => send('tags-discover'),
      onSettled,
    }),
  };
}

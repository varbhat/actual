import type { MetadataPrefs } from '@actual-app/core/types/prefs';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { send } from '#lib/backend';

export function useMetadataPrefs() {
  return (
    useQuery({
      queryKey: ['preferences', 'metadata'],
      queryFn: async () => ((await send('load-prefs')) ?? {}) as MetadataPrefs,
    }).data ?? ({} as MetadataPrefs)
  );
}

export function useSaveMetadataPrefs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (prefs: Partial<MetadataPrefs>) => send('save-prefs', prefs),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ['preferences'] }),
  });
}

export function useServerVersion() {
  return useQuery({
    queryKey: ['server', 'version'],
    queryFn: async () => {
      const r = (await send('get-server-version')) as {
        version?: string;
        error?: string;
      };
      return r?.version ?? null;
    },
  }).data;
}

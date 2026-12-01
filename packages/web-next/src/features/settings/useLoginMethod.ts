import { useQuery } from '@tanstack/react-query';

import { send } from '#lib/backend';

/** The server's active login method ('password' | 'openid' | 'header'). */
export function useLoginMethod(enabled: boolean) {
  return useQuery({
    queryKey: ['server', 'login-methods'],
    enabled,
    queryFn: async () => {
      const r = (await send('subscribe-get-login-methods')) as {
        methods?: Array<{ method: string; active: boolean | number }>;
      };
      return r.methods?.find(m => m.active)?.method ?? 'password';
    },
  }).data;
}

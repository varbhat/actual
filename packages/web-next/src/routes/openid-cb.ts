import { createFileRoute, redirect } from '@tanstack/react-router';

import { send } from '#lib/backend';

// OpenID provider redirects here with ?token=…
export const Route = createFileRoute('/openid-cb')({
  validateSearch: (s: Record<string, unknown>): { token?: string } => ({
    token: typeof s.token === 'string' ? s.token : undefined,
  }),
  beforeLoad: async ({ search }) => {
    if (search.token) {
      await send('subscribe-set-token', { token: search.token });
    }
    throw redirect({ to: '/budgets' });
  },
});

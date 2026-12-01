import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { createFileRoute } from '@tanstack/react-router';

import { send } from '#lib/backend';

export const Route = createFileRoute('/enablebanking/auth_callback')({
  validateSearch: (s: Record<string, unknown>) => ({
    code: typeof s.code === 'string' ? s.code : undefined,
    state: typeof s.state === 'string' ? s.state : undefined,
    error: typeof s.error === 'string' ? s.error : undefined,
  }),
  component: function EnableBankingCallback() {
    const { t } = useTranslation();
    const { code, state, error } = Route.useSearch();
    const [msg, setMsg] = useState(t('Completing authorization…'));
    const called = useRef(false);
    useEffect(() => {
      if (called.current) return;
      called.current = true;
      void (async () => {
        if (error) {
          return setMsg(
            t('Authorization was denied or failed: {{error}}', { error }),
          );
        }
        if (
          !code ||
          !state ||
          state !== localStorage.getItem('enablebanking_auth_state')
        ) {
          return setMsg(t('Authorization state mismatch. Please try again.'));
        }
        const r = (await send('enablebanking-complete-auth', {
          code,
          state,
        })) as { error?: unknown };
        if (r?.error) return setMsg(t('Failed to complete authorization.'));
        localStorage.removeItem('enablebanking_auth_state');
        setMsg(t('Authorization complete. You can close this window.'));
        setTimeout(() => window.close(), 1500);
      })();
    }, [code, state, error, t]);
    return <p className="p-10 text-center">{msg}</p>;
  },
});

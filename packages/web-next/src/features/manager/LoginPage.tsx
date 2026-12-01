import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { Button } from '#components/ui/Button';
import { TextInput } from '#components/ui/TextInput';
import { selectClass } from '#features/settings/fieldClass';
import { send } from '#lib/backend';

import { ManagerShell } from './ManagerShell';
import { OpenIdLogin } from './OpenIdLogin';

type Method = { method: string; displayName: string; active: boolean | number };

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: methods = [] } = useQuery({
    queryKey: ['server', 'login-methods'],
    queryFn: async () =>
      ((await send('subscribe-get-login-methods')) as { methods?: Method[] })
        .methods ?? [
        { method: 'password', displayName: 'Password', active: true },
      ],
  });
  const [chosen, setChosen] = useState<string | null>(null);
  const method = chosen ?? methods.find(m => m.active)?.method ?? 'password';
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const messages: Record<string, string> = {
    'invalid-password': t('Invalid password'),
    'network-failure': t('Unable to contact the server'),
    'internal-error': t('Internal error'),
    'not-trusted': t('Proxy not trusted'),
    'invalid-header': t('No header sent'),
  };
  const signIn = async () => {
    setError(null);
    const res = (await send(
      'subscribe-sign-in',
      method === 'openid'
        ? { loginMethod: 'openid', returnUrl: window.location.origin }
        : { password, loginMethod: method },
    )) as { error?: string; redirectUrl?: string };
    if (res.error) return setError(messages[res.error] ?? res.error);
    if (res.redirectUrl) return window.location.assign(res.redirectUrl);
    await queryClient.invalidateQueries({ queryKey: ['server'] });
    void navigate({ to: '/budgets' });
  };
  return (
    <ManagerShell title={t('Sign in to this Actual instance')}>
      {methods.length > 1 && (
        <label className="mb-4 block space-y-1 text-[14px]">
          <span className="font-semibold">
            <Trans>Authentication method</Trans>
          </span>
          <select
            className={selectClass}
            value={method}
            onChange={e => setChosen(e.target.value)}
          >
            {methods.map(m => (
              <option key={m.method} value={m.method}>
                {m.displayName}
              </option>
            ))}
          </select>
        </label>
      )}
      <form
        className="space-y-3"
        onSubmit={e => {
          e.preventDefault();
          void signIn();
        }}
      >
        {method === 'password' && (
          <TextInput
            type="password"
            autoFocus
            aria-label={t('Password')}
            placeholder={t('Password')}
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        )}
        {method === 'header' && (
          <p className="text-[14px] text-ink-muted">
            <Trans>Signing in with the header sent by your proxy.</Trans>
          </p>
        )}
        {error && <p className="text-[13px] text-danger">{error}</p>}
        {method !== 'openid' && (
          <Button type="submit" variant="primary" className="w-full">
            <Trans>Sign in</Trans>
          </Button>
        )}
      </form>
      {method === 'openid' && (
        <OpenIdLogin
          hasPassword={methods.some(m => m.method === 'password')}
          onError={e => setError(e && (messages[e] ?? e))}
        />
      )}
      <Button
        variant="ghost"
        className="mt-4 w-full"
        onClick={() => void navigate({ to: '/config-server' })}
      >
        {t('Change server URL')}
      </Button>
    </ManagerShell>
  );
}

import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { OpenIdConfig } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { Button } from '#components/ui/Button';
import { ExternalLink } from '#components/ui/ExternalLink';
import { Segmented } from '#components/ui/Segmented';
import { TextInput } from '#components/ui/TextInput';
import { OpenIdFields } from '#features/settings/OpenIdFields';
import { send } from '#lib/backend';
import { withLoading } from '#lib/loading';

import { ManagerShell } from './ManagerShell';

/** First-time server setup: a password or OpenID. */
export function BootstrapPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<'password' | 'openid'>('password');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [openId, setOpenId] = useState<OpenIdConfig>({
    selectedProvider: 'google',
    client_id: '',
    client_secret: '',
    server_hostname: window.location.origin,
    discoveryURL: 'https://accounts.google.com',
  });
  const [error, setError] = useState<string | null>(null);
  const errorMessages: Record<string, string> = {
    'invalid-password': t('Password cannot be empty'),
    'password-match': t('Passwords do not match'),
    'network-failure': t('Unable to contact the server'),
    'missing-issuer': t('OpenID server cannot be empty'),
    'missing-client-id': t('Client ID cannot be empty'),
    'missing-client-secret': t('Client secret cannot be empty'),
  };
  const tryDemo = async () => {
    await withLoading(t('Loading...'), () => send('create-demo-budget'));
    queryClient.clear();
    void navigate({ to: '/' });
  };
  const submit = async () => {
    if (mode === 'password' && password !== confirm) {
      return setError(t('Passwords do not match'));
    }
    const res = (await send(
      'subscribe-bootstrap',
      mode === 'password'
        ? { password }
        : { openId: { ...openId, server_hostname: window.location.origin } },
    )) as { error?: string };
    if (res.error) return setError(errorMessages[res.error] ?? res.error);
    if (mode === 'password') {
      await send('subscribe-sign-in', { password, loginMethod: 'password' });
    }
    await queryClient.invalidateQueries({ queryKey: ['server'] });
    void navigate({ to: mode === 'password' ? '/budgets' : '/login' });
  };
  return (
    <ManagerShell title={t('Welcome to Actual')}>
      <p className="mb-3 text-[15px] text-ink-muted">
        {t(
          'Actual is a super fast privacy-focused app for managing your finances. To secure your data, set up how you sign in to this server. You can change this later in Settings.',
        )}
      </p>
      <p className="mb-5 text-[15px] text-ink-muted">
        <Trans>
          Consider opening{' '}
          <ExternalLink href="https://actualbudget.org/docs/tour/">
            our tour
          </ExternalLink>{' '}
          in a new tab for some guidance on what to do when you&apos;ve set your
          password.
        </Trans>
      </p>
      <Segmented
        size="lg"
        fullWidth
        className="mb-4"
        label={t('Authentication method')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'password', label: t('Password') },
          { value: 'openid', label: t('OpenID') },
        ]}
      />
      <form
        className="space-y-3"
        onSubmit={e => {
          e.preventDefault();
          void submit();
        }}
      >
        {mode === 'password' ? (
          <>
            <TextInput
              type="password"
              aria-label={t('Password')}
              placeholder={t('Password')}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <TextInput
              type="password"
              aria-label={t('Confirm password')}
              placeholder={t('Confirm password')}
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
            />
          </>
        ) : (
          <OpenIdFields value={openId} onChange={setOpenId} />
        )}
        {mode === 'openid' && (
          <p className="text-[13px] text-warning">
            <Trans>
              The first user to login with OpenID will be the{' '}
              <strong>server owner</strong>. This can&apos;t be changed using
              UI.
            </Trans>
          </p>
        )}
        {error && <p className="text-[13px] text-danger">{error}</p>}
        <Button type="submit" variant="primary" className="w-full">
          {t('OK')}
        </Button>
      </form>
      <Button
        variant="ghost"
        className="mt-3 w-full"
        onClick={() => void tryDemo()}
      >
        <Trans>Try demo</Trans>
      </Button>
    </ManagerShell>
  );
}

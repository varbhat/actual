import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { OpenIdConfig } from '@actual-app/core/types/models';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { TextInput } from '#components/ui/TextInput';
import { send } from '#lib/backend';

import { OpenIdFields } from './OpenIdFields';

/** Switch the server between password and OpenID login. */
export function AuthDialog({
  opened,
  toOpenId,
  onClose,
}: {
  opened: boolean;
  toOpenId: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [config, setConfig] = useState<OpenIdConfig>({
    selectedProvider: 'google',
    client_id: '',
    client_secret: '',
    server_hostname: window.location.origin,
    discoveryURL: 'https://accounts.google.com',
  });
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    const res = (
      toOpenId
        ? await send('enable-openid', {
            openId: { ...config, server_hostname: window.location.origin },
          })
        : await send('enable-password', { password })
    ) as { error?: string } | undefined;
    if (res?.error) {
      setError(res.error);
    } else {
      await send('subscribe-sign-out');
      window.location.assign('/');
    }
  };
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={toOpenId ? t('Enable OpenID') : t('Revert to password')}
      size={520}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button variant="primary" onClick={() => void submit()}>
            {toOpenId ? t('Enable OpenID') : t('Use password')}
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-[14px]">
        {toOpenId ? (
          <>
            <p className="text-ink-muted">
              {t(
                'After switching, everyone signs in with your identity provider. The first user to sign in becomes the server owner.',
              )}
            </p>
            <OpenIdFields value={config} onChange={setConfig} />
          </>
        ) : (
          <>
            <p className="text-ink-muted">
              {t(
                'After switching, OpenID users will no longer be able to sign in. Set the server password:',
              )}
            </p>
            <TextInput
              type="password"
              aria-label={t('New password')}
              placeholder={t('New password')}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </>
        )}
        {error && <p className="text-danger">{error}</p>}
      </div>
    </Dialog>
  );
}

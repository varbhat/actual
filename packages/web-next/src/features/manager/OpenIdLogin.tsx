import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { OpenIdConfig } from '@actual-app/core/types/models';
import { useNavigate } from '@tanstack/react-router';

import { Button } from '#components/ui/Button';
import { TextInput } from '#components/ui/TextInput';
import { OpenIdFields } from '#features/settings/OpenIdFields';
import { send } from '#lib/backend';

/**
 * Desktop's OpenIdLogin: before anyone has signed in, warns that the first
 * user becomes the server owner, asks for the server password when one is
 * still set, and lets the configuration be reviewed first.
 */
export function OpenIdLogin({
  hasPassword,
  onError,
}: {
  /** The server still accepts its password (switching from password). */
  hasPassword: boolean;
  onError: (error: string | null) => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [noOwnerYet, setNoOwnerYet] = useState(false);
  const [password, setPassword] = useState('');
  const [review, setReview] = useState<OpenIdConfig | null>(null);
  useEffect(() => {
    void send('owner-created').then(created =>
      setNoOwnerYet(created === false),
    );
  }, []);
  const needsPassword = noOwnerYet && hasPassword;

  const signIn = async () => {
    onError(null);
    const res = (await send('subscribe-sign-in', {
      loginMethod: 'openid',
      returnUrl: window.location.origin,
      password,
    })) as { error?: string; redirectUrl?: string };
    if (res.error) return onError(res.error);
    if (res.redirectUrl) window.location.assign(res.redirectUrl);
  };
  const openReview = async () => {
    const config = (await send('get-openid-config', { password })) as
      | { openId: OpenIdConfig }
      | { error: string };
    if ('error' in config) return onError(config.error);
    onError(null);
    setReview(config.openId);
  };
  const saveReview = async () => {
    if (!review) return;
    onError(null);
    const { error } = (await send('subscribe-bootstrap', {
      openId: review,
    })) as { error?: string };
    if (error) return onError(error);
    void navigate({ to: '/' });
  };

  if (review) {
    return (
      <form
        className="space-y-3"
        onSubmit={e => {
          e.preventDefault();
          void saveReview();
        }}
      >
        <h2 className="text-center text-[13px] font-bold text-ink-muted">
          <Trans>Review OpenID configuration</Trans>
        </h2>
        <OpenIdFields value={review} onChange={setReview} />
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            onClick={() => {
              setReview(null);
              setPassword('');
            }}
          >
            <Trans>Cancel</Trans>
          </Button>
          <Button type="submit" variant="primary">
            <Trans>OK</Trans>
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form
      className="space-y-3"
      onSubmit={e => {
        e.preventDefault();
        void signIn();
      }}
    >
      {needsPassword && (
        <TextInput
          type="password"
          autoFocus
          aria-label={t('Enter server password')}
          placeholder={t('Enter server password')}
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
      )}
      <Button
        type="submit"
        variant="primary"
        className="w-full"
        disabled={needsPassword && !password}
      >
        {noOwnerYet ? t('Start using OpenID') : t('Sign in with OpenID')}
      </Button>
      {noOwnerYet && (
        <>
          <p className="text-[13px] text-warning">
            <Trans>
              The first user to login with OpenID will be the{' '}
              <strong>server owner</strong>. This can&apos;t be changed using
              UI.
            </Trans>
          </p>
          {hasPassword && (
            <Button
              variant="ghost"
              className="w-full"
              disabled={!password}
              onClick={() => void openReview()}
            >
              <Trans>Review OpenID configuration</Trans>
            </Button>
          )}
        </>
      )}
    </form>
  );
}

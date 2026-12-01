import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useNavigate } from '@tanstack/react-router';

import { Button } from '#components/ui/Button';
import { TextInput } from '#components/ui/TextInput';
import { send } from '#lib/backend';

import { ManagerShell } from './ManagerShell';

export function ChangePasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <ManagerShell title={t('Change server password')}>
      <p className="mb-5 text-[15px] text-ink-muted">
        {t(
          'This will change the password for this server instance. All existing sessions will stay logged in.',
        )}
      </p>
      <form
        className="space-y-3"
        onSubmit={async e => {
          e.preventDefault();
          if (password !== confirm) {
            return setMsg({ ok: false, text: t('Passwords do not match') });
          }
          const res = (await send('subscribe-change-password', {
            password,
            currentPassword: current,
          })) as { error?: string };
          setMsg(
            res.error
              ? { ok: false, text: res.error }
              : { ok: true, text: t('Password changed') },
          );
        }}
      >
        <TextInput
          type="password"
          aria-label={t('Current password')}
          placeholder={t('Current password')}
          value={current}
          onChange={e => setCurrent(e.target.value)}
        />
        <TextInput
          type="password"
          aria-label={t('New password')}
          placeholder={t('New password')}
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
        {msg && (
          <p
            className={
              msg.ok ? 'text-[13px] text-success' : 'text-[13px] text-danger'
            }
          >
            {msg.text}
          </p>
        )}
        <div className="flex gap-2">
          <Button onClick={() => void navigate({ to: '/budgets' })}>
            <Trans>Back</Trans>
          </Button>
          <Button type="submit" variant="primary" className="flex-1">
            <Trans>Change password</Trans>
          </Button>
        </div>
      </form>
    </ManagerShell>
  );
}

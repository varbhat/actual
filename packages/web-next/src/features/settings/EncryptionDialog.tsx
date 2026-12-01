import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { TextInput } from '#components/ui/TextInput';
import { send } from '#lib/backend';

export function EncryptionDialog({
  opened,
  isNewKey,
  onClose,
}: {
  opened: boolean;
  isNewKey: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!password) return;
    setBusy(true);
    const res = (await send('key-make', { password })) as
      | { error?: { reason: string } }
      | undefined;
    setBusy(false);
    if (res?.error) {
      setError(
        res.error.reason === 'network'
          ? t('Unable to reach the server.')
          : t('Something went wrong creating the key.'),
      );
    } else {
      onClose();
    }
  };
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={isNewKey ? t('Generate new key') : t('Enable encryption')}
      size={520}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={!password || busy}
            onClick={() => void submit()}
          >
            {isNewKey ? t('Generate key') : t('Enable')}
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-[14px]">
        <p>
          {t(
            'Your data will be encrypted with a key derived from this password before it is synced. Other devices need the password to open the budget.',
          )}
        </p>
        <p className="font-semibold text-danger">
          {t(
            'If you forget this password, there is no way to recover your synced data.',
          )}
        </p>
        <TextInput
          type={show ? 'text' : 'password'}
          autoFocus
          aria-label={t('Password')}
          placeholder={t('Password')}
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <label className="flex items-center gap-2 text-[13px]">
          <input
            type="checkbox"
            checked={show}
            onChange={e => setShow(e.target.checked)}
            className="size-4 accent-[var(--color-primary)]"
          />
          <Trans>Show password</Trans>
        </label>
        {error && <p className="text-danger">{error}</p>}
      </div>
    </Dialog>
  );
}

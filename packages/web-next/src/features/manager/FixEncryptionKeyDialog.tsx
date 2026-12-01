import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { ExternalLink } from '#components/ui/ExternalLink';
import { TextInput } from '#components/ui/TextInput';
import { send } from '#lib/backend';
import { getTestKeyError } from '#lib/budgetErrors';

/** Actual's "This file is encrypted" password prompt (`key-test`). */
export function FixEncryptionKeyDialog({
  cloudFileId,
  hasExistingKey,
  onSuccess,
  onClose,
}: {
  cloudFileId?: string;
  hasExistingKey: boolean;
  onSuccess?: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!password || busy) return;
    setBusy(true);
    setError(null);
    const { error: keyError } = await send('key-test', {
      password,
      cloudFileId,
    });
    setBusy(false);
    if (keyError) {
      setError(getTestKeyError(keyError.reason));
      return;
    }
    onClose();
    onSuccess?.();
  };
  return (
    <Dialog
      opened
      onClose={onClose}
      title={
        hasExistingKey ? t('Decrypt budget file') : t('This file is encrypted')
      }
      size={480}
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
            {hasExistingKey ? t('Unlock') : t('Create key')}
          </Button>
        </>
      }
    >
      <form
        className="space-y-3 text-[14px]"
        onSubmit={e => {
          e.preventDefault();
          void submit();
        }}
      >
        <p>
          {hasExistingKey
            ? t(
                'Please provide the encryption key to unlock this budget file. You may be unlocking it for the first time, or the key has changed. Enter your password to continue.',
              )
            : t(
                "We don't have a key that encrypts or decrypts this file. Enter the password for this file to create the key for encryption.",
              )}{' '}
          <ExternalLink href="https://actualbudget.org/docs/getting-started/sync/#end-to-end-encryption">
            <Trans>Learn more</Trans>
          </ExternalLink>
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
          />
          <Trans>Show password</Trans>
        </label>
        {error && <p className="text-[13px] text-danger">{error}</p>}
      </form>
    </Dialog>
  );
}

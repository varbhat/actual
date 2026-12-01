import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { TextInput } from '#components/ui/TextInput';
import { toast } from '#components/ui/Toast';
import { send } from '#lib/backend';
import { withLoading } from '#lib/loading';

import type { BudgetFile } from './files';

/**
 * Actual's duplicate-budget dialog: a unique "… - copy" name, and for a
 * hosted file the choice of duplicating for all devices or locally only.
 */
export function DuplicateFileDialog({
  file,
  onClose,
  onDuplicated,
}: {
  file: BudgetFile & { id: string };
  onClose: () => void;
  onDuplicated: () => void;
}) {
  const { t } = useTranslation();
  const suggested = `${file.name} - ${t('copy')}`;
  const [name, setName] = useState(suggested);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isCloudFile = !!file.cloudFileId && file.state !== 'broken';

  useEffect(() => {
    let cancelled = false;
    void send('unique-budget-name', { name: suggested }).then(unique => {
      if (!cancelled) setName(unique);
    });
    return () => {
      cancelled = true;
    };
  }, [suggested]);

  const duplicate = async (cloudSync: boolean) => {
    const newName = name.trim();
    const { valid, message } = await send('validate-budget-name', {
      name: newName,
    });
    if (!valid) {
      setError(message ?? t('Unknown error with budget name'));
      return;
    }
    setBusy(true);
    try {
      await withLoading(
        t('Duplicating: {{oldName}} to: {{newName}}', {
          oldName: file.name,
          newName,
        }),
        () =>
          send('duplicate-budget', {
            id: file.id,
            newName,
            cloudSync,
            open: 'none',
          }),
      );
      toast(t('Duplicate file "{{newName}}" created.', { newName }), {
        tone: 'success',
      });
      onDuplicated();
      onClose();
    } catch {
      toast(t('Failed to duplicate budget file.'), { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      opened
      onClose={onClose}
      title={t('Duplicate "{{fileName}}"', { fileName: file.name })}
      size={520}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          {isCloudFile && (
            <Button
              variant="primary"
              disabled={busy || !name.trim()}
              onClick={() => void duplicate(true)}
            >
              <Trans>Duplicate for all devices</Trans>
            </Button>
          )}
          <Button
            variant={isCloudFile ? 'secondary' : 'primary'}
            disabled={busy || !name.trim()}
            onClick={() => void duplicate(false)}
          >
            {isCloudFile ? t('Duplicate locally') : t('Duplicate')}
          </Button>
        </>
      }
    >
      <form
        className="space-y-3 text-[14px]"
        onSubmit={e => {
          e.preventDefault();
          void duplicate(isCloudFile);
        }}
      >
        <label className="block space-y-1">
          <span className="font-semibold">
            <Trans>New budget name</Trans>
          </span>
          <TextInput
            autoFocus
            value={name}
            aria-invalid={!!error}
            onChange={e => {
              setName(e.target.value);
              setError(null);
            }}
          />
        </label>
        {error && <p className="text-[13px] text-danger">{error}</p>}
        {isCloudFile && (
          <p className="text-ink-muted">
            <Trans>
              Your budget is hosted on a server, making it accessible for
              download on your devices. Would you like to duplicate this budget
              for all your devices or keep it stored locally on this device?
            </Trans>
          </p>
        )}
      </form>
    </Dialog>
  );
}

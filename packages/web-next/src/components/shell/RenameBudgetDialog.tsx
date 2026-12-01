import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { TextInput } from '#components/ui/TextInput';
import { send } from '#lib/backend';

/** Renames the open budget (metadata pref `budgetName`). */
export function RenameBudgetDialog({
  current,
  onClose,
}: {
  current: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [name, setName] = useState(current);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === current) return onClose();
    const v = (await send('validate-budget-name', { name: trimmed })) as {
      valid: boolean;
      message?: string;
    };
    if (!v.valid) return setError(v.message ?? t('Invalid name'));
    await send('save-prefs', { budgetName: trimmed });
    await queryClient.invalidateQueries();
    onClose();
  };
  return (
    <Dialog
      opened
      onClose={onClose}
      title={t('Rename budget')}
      size={420}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button variant="primary" onClick={() => void save()}>
            <Trans>Save</Trans>
          </Button>
        </>
      }
    >
      <form
        onSubmit={e => {
          e.preventDefault();
          void save();
        }}
      >
        <TextInput
          aria-label={t('Budget name')}
          value={name}
          onChange={e => setName(e.target.value)}
        />
        {error && <p className="mt-2 text-[13px] text-danger">{error}</p>}
      </form>
    </Dialog>
  );
}

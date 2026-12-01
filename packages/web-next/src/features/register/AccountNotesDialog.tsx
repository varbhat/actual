import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { TextArea } from '#components/ui/TextArea';
import { send } from '#lib/backend';
import { keys, useNote } from '#lib/data';

export function AccountNotesDialog({
  id,
  opened,
  onClose,
}: {
  id: string;
  opened: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { data: note = '' } = useNote(id);
  const [draft, setDraft] = useState(note);
  useEffect(() => {
    if (opened) setDraft(note);
  }, [opened, note]);
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: () => send('notes-save', { id, note: draft }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: keys.notes(id) }),
  });
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={t('Account notes')}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              save.mutate();
              onClose();
            }}
          >
            <Trans>Save</Trans>
          </Button>
        </>
      }
    >
      <TextArea
        autoFocus
        rows={8}
        value={draft}
        onChange={e => setDraft(e.target.value)}
      />
    </Dialog>
  );
}

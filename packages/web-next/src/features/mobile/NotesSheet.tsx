import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { send } from '#lib/backend';
import { keys, useNote } from '#lib/data';

import { Sheet } from './Sheet';

/** Edit a note (month, category group…) in a bottom sheet, like desktop's mobile notes modal. */
export function NotesSheet({
  id,
  title,
  onClose,
}: {
  id: string;
  title: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: note } = useNote(id);
  // null until edited: shows the saved note as it loads.
  const [draft, setDraft] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: (text: string) => send('notes-save', { id, note: text }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: keys.notes(id) }),
  });
  return (
    <Sheet opened onClose={onClose} title={title}>
      <form
        className="space-y-3 px-4 pb-[max(16px,env(safe-area-inset-bottom))]"
        onSubmit={e => {
          e.preventDefault();
          if (draft != null && draft !== (note ?? '')) save.mutate(draft);
          onClose();
        }}
      >
        <textarea
          rows={8}
          aria-label={t('Notes')}
          placeholder={t('Notes (Markdown supported)')}
          value={draft ?? note ?? ''}
          onChange={e => setDraft(e.target.value)}
          className="w-full resize-none rounded-xl border border-line bg-canvas p-3 text-[15px] outline-none focus:border-primary"
        />
        <button
          type="submit"
          className="h-12 w-full rounded-2xl bg-primary font-bold text-white"
        >
          <Trans>Save notes</Trans>
        </button>
      </form>
    </Sheet>
  );
}

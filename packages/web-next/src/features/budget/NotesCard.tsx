import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { TextArea } from '#components/ui/Input';
import { NoteText } from '#components/ui/NoteText';
import { send } from '#lib/backend';
import { keys, useNote } from '#lib/data';

import { InspectorCard } from './InspectorCard';

/** Editable notes card. Notes may contain goal templates (#template lines). */
export function NotesCard({ id, title }: { id: string; title?: string }) {
  const { t } = useTranslation();
  const { data: note = '' } = useNote(id);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (text: string) => send('notes-save', { id, note: text }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: keys.notes(id) }),
  });
  const startEditing = () => {
    setDraft(note);
    setEditing(true);
  };
  return (
    <InspectorCard title={title ?? t('Notes')}>
      {editing ? (
        <form
          className="space-y-2"
          onSubmit={e => {
            e.preventDefault();
            save.mutate(draft);
            setEditing(false);
          }}
        >
          <TextArea
            autoFocus
            rows={5}
            placeholder={t('Notes (Markdown supported)')}
            value={draft}
            onChange={e => setDraft(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button onClick={() => setEditing(false)}>
              <Trans>Cancel</Trans>
            </Button>
            <Button type="submit" variant="primary">
              <Trans>Save</Trans>
            </Button>
          </div>
        </form>
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-label={t('Edit notes')}
          // Links in the rendered notes open normally; anywhere else edits.
          onClick={e => {
            if ((e.target as HTMLElement).closest('a')) return;
            startEditing();
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' && e.target === e.currentTarget) {
              e.preventDefault();
              startEditing();
            }
          }}
          className="block w-full cursor-pointer rounded-lg p-1 text-left text-[13px] hover:bg-surface"
        >
          {note ? (
            <NoteText text={note} />
          ) : (
            <span className="text-ink-faint">
              <Trans>Add a note…</Trans>
            </span>
          )}
        </div>
      )}
    </InspectorCard>
  );
}

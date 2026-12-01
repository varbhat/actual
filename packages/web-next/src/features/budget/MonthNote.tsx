import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { TextArea } from '#components/ui/Input';
import { Popover } from '#components/ui/Popover';
import { send } from '#lib/backend';
import { keys, useNote } from '#lib/data';

export function MonthNote({ month }: { month: string }) {
  const { t } = useTranslation();
  const id = `budget-${month}`;
  const { data: note = '' } = useNote(id);
  const [opened, setOpened] = useState(false);
  const [draft, setDraft] = useState('');
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (text: string) => send('notes-save', { id, note: text }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: keys.notes(id) }),
  });
  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-start"
      width={280}
      target={
        <button
          type="button"
          onClick={() => {
            setDraft(note);
            setOpened(true);
          }}
          className="block max-w-[200px] truncate text-left text-[12px] text-ink-muted hover:text-ink hover:underline"
        >
          {note ? note.split('\n')[0] : t('Enter a note…')}
        </button>
      }
    >
      <form
        onSubmit={e => {
          e.preventDefault();
          save.mutate(draft);
          setOpened(false);
        }}
        className="space-y-2"
      >
        <TextArea
          autoFocus
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder={t('Enter a note…')}
        />
        <div className="flex justify-end">
          <Button type="submit" variant="primary">
            {t('OK')}
          </Button>
        </div>
      </form>
    </Popover>
  );
}

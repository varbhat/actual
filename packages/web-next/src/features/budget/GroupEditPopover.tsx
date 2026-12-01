import type { ReactElement } from 'react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Rename / notes / sort / hide / delete a category group.
import type { CategoryGroupEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { TextArea, TextInput } from '#components/ui/Input';
import { Popover } from '#components/ui/Popover';
import { toast } from '#components/ui/Toast';
import { send } from '#lib/backend';
import { useBudgetActions } from '#lib/budget';
import { useCategoryActions } from '#lib/categories';
import { keys, useNote } from '#lib/data';

import { DeleteGroupDialog } from './DeleteGroupDialog';

export function GroupEditPopover({
  group,
  month,
  children,
}: {
  group: CategoryGroupEntity;
  /** Budget month, for "Overwrite with templates". */
  month?: string;
  children: ReactElement;
}) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [name, setName] = useState(group.name);
  const [deleting, setDeleting] = useState(false);
  const { updateGroup } = useCategoryActions();
  const budgetActions = useBudgetActions();
  const { data: note = '' } = useNote(group.id);
  const [noteDraft, setNoteDraft] = useState('');
  return (
    <>
      <Popover
        opened={opened}
        onChange={o => {
          if (o) {
            setName(group.name);
            setNoteDraft(note);
          }
          setOpened(o);
        }}
        width={320}
        position="bottom-start"
        target={<span onClick={() => setOpened(o => !o)}>{children}</span>}
      >
        <form
          className="space-y-3"
          onSubmit={e => {
            e.preventDefault();
            if (name.trim() && name !== group.name) {
              updateGroup.mutate({ id: group.id, name: name.trim() });
            }
            if (noteDraft !== note) {
              void send('notes-save', { id: group.id, note: noteDraft }).then(
                () =>
                  queryClient.invalidateQueries({
                    queryKey: keys.notes(group.id),
                  }),
              );
            }
            setOpened(false);
          }}
        >
          <TextInput
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            aria-label={t('Group name')}
          />
          <TextArea
            rows={3}
            value={noteDraft}
            onChange={e => setNoteDraft(e.target.value)}
            placeholder={t('Notes')}
            aria-label={t('Group notes')}
          />
          <div className="flex items-center gap-2 text-[13px]">
            <span className="text-ink-muted">
              <Trans>Sort categories</Trans>
            </span>
            {(['asc', 'desc'] as const).map(direction => (
              <Button
                key={direction}
                size="xs"
                onClick={async () => {
                  await send('categories-sort', {
                    groupId: group.id,
                    direction,
                  });
                  await queryClient.invalidateQueries({
                    queryKey: ['categories'],
                  });
                  setOpened(false);
                }}
              >
                {direction === 'asc' ? t('A → Z') : t('Z → A')}
              </Button>
            ))}
          </div>
          {month && !group.is_income && (
            <Button
              size="xs"
              onClick={() => {
                budgetActions.applyGroupTemplates.mutate({
                  month,
                  categories: (group.categories ?? [])
                    .filter(c => !c.hidden)
                    .map(c => c.id),
                });
                toast(
                  t('Applied templates to {{name}}', { name: group.name }),
                  {
                    tone: 'success',
                  },
                );
                setOpened(false);
              }}
            >
              <Trans>Overwrite with templates</Trans>
            </Button>
          )}
          <div className="flex items-center gap-2">
            {!group.is_income && (
              <Button
                onClick={() => {
                  updateGroup.mutate({ id: group.id, hidden: !group.hidden });
                  setOpened(false);
                }}
              >
                {group.hidden ? t('Show') : t('Hide')}
              </Button>
            )}
            <Button
              variant="danger"
              onClick={() => {
                setOpened(false);
                setDeleting(true);
              }}
            >
              <Trans>Delete</Trans>
            </Button>
            <Button className="ml-auto" onClick={() => setOpened(false)}>
              <Trans>Cancel</Trans>
            </Button>
            <Button type="submit" variant="primary">
              {t('OK')}
            </Button>
          </div>
        </form>
      </Popover>
      <DeleteGroupDialog
        group={group}
        opened={deleting}
        onClose={() => setDeleting(false)}
      />
    </>
  );
}

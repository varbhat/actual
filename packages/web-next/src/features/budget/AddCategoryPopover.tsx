import type { ReactElement } from 'react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { TextInput } from '#components/ui/Input';
import { Popover } from '#components/ui/Popover';
import { useCategoryActions } from '#lib/categories';

/** "+ Category" on a group, or "+ Category group" in the toolbar when no groupId. */
export function AddCategoryPopover({
  groupId,
  isIncome,
  children,
}: {
  groupId?: string;
  isIncome?: boolean;
  children: ReactElement;
}) {
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [name, setName] = useState('');
  const { createCategory, createGroup } = useCategoryActions();
  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      width={280}
      position="bottom-start"
      target={
        <span
          onClick={e => {
            e.stopPropagation();
            setName('');
            setOpened(o => !o);
          }}
        >
          {children}
        </span>
      }
    >
      <form
        className="space-y-3"
        onSubmit={e => {
          e.preventDefault();
          const trimmed = name.trim();
          if (!trimmed) return;
          if (groupId) {
            createCategory.mutate({ name: trimmed, groupId, isIncome });
          } else {
            createGroup.mutate({ name: trimmed });
          }
          setOpened(false);
        }}
      >
        <TextInput
          autoFocus
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder={groupId ? t('New category') : t('New category group')}
        />
        <div className="flex justify-end gap-2">
          <Button onClick={() => setOpened(false)}>
            <Trans>Cancel</Trans>
          </Button>
          <Button type="submit" variant="primary" disabled={!name.trim()}>
            {t('OK')}
          </Button>
        </div>
      </form>
    </Popover>
  );
}

import type { ReactElement } from 'react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Rename / hide / delete a category (YNAB's name popover).
import type { CategoryEntity } from '@actual-app/core/types/models';

import { Button } from '#components/ui/Button';
import { TextInput } from '#components/ui/Input';
import { Popover } from '#components/ui/Popover';
import { useCategoryActions } from '#lib/categories';

import { DeleteCategoryDialog } from './DeleteCategoryDialog';

export function CategoryEditPopover({
  category,
  children,
  opened: openedProp,
  onChange,
}: {
  category: CategoryEntity;
  children: ReactElement;
  opened?: boolean;
  onChange?: (o: boolean) => void;
}) {
  const { t } = useTranslation();
  const [openedState, setOpenedState] = useState(false);
  const opened = openedProp ?? openedState;
  const setOpened = onChange ?? setOpenedState;
  const [name, setName] = useState(category.name);
  const [deleting, setDeleting] = useState(false);
  const { updateCategory } = useCategoryActions();
  return (
    <>
      <Popover
        opened={opened}
        onChange={o => {
          if (o) setName(category.name);
          setOpened(o);
        }}
        width={320}
        position="bottom-start"
        target={children}
      >
        <form
          className="space-y-3"
          onSubmit={e => {
            e.preventDefault();
            if (name.trim() && name !== category.name) {
              updateCategory.mutate({ id: category.id, name: name.trim() });
            }
            setOpened(false);
          }}
        >
          <TextInput
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            aria-label={t('Category name')}
          />
          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                updateCategory.mutate({
                  id: category.id,
                  hidden: !category.hidden,
                });
                setOpened(false);
              }}
            >
              {category.hidden ? t('Show') : t('Hide')}
            </Button>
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
      <DeleteCategoryDialog
        category={category}
        opened={deleting}
        onClose={() => setDeleting(false)}
      />
    </>
  );
}

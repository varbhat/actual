import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { CategoryEntity } from '@actual-app/core/types/models';
import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';

import { DeleteCategoryDialog } from '#features/budget/DeleteCategoryDialog';
import { useCategoryActions } from '#lib/categories';

import { NameSheet } from './NameSheet';
import { Sheet } from './Sheet';
import { SheetAction } from './SheetAction';

/** Category ⋮ sheet in Edit budget mode: rename, hide/show, delete (with reassignment). */
export function CategoryActionsSheet({
  category,
  onClose,
}: {
  category: CategoryEntity;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { updateCategory } = useCategoryActions();
  const [mode, setMode] = useState<'menu' | 'rename' | 'delete'>('menu');
  if (mode === 'rename') {
    return (
      <NameSheet
        title={t('Rename category')}
        initial={category.name}
        onSave={name => updateCategory.mutate({ id: category.id, name })}
        onClose={onClose}
      />
    );
  }
  if (mode === 'delete') {
    return (
      <DeleteCategoryDialog category={category} opened onClose={onClose} />
    );
  }
  return (
    <Sheet opened onClose={onClose} title={category.name}>
      <div className="pb-[max(12px,env(safe-area-inset-bottom))]">
        <SheetAction
          icon={<Pencil className="size-4" />}
          onClick={() => setMode('rename')}
        >
          <Trans>Rename category</Trans>
        </SheetAction>
        <SheetAction
          icon={
            category.hidden ? (
              <Eye className="size-4" />
            ) : (
              <EyeOff className="size-4" />
            )
          }
          onClick={() => {
            updateCategory.mutate({
              id: category.id,
              hidden: !category.hidden,
            });
            onClose();
          }}
        >
          {category.hidden ? t('Show category') : t('Hide category')}
        </SheetAction>
        <SheetAction
          danger
          icon={<Trash2 className="size-4" />}
          onClick={() => setMode('delete')}
        >
          <Trans>Delete category</Trans>
        </SheetAction>
      </div>
    </Sheet>
  );
}

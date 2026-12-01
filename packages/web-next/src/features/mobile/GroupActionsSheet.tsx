import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { CategoryGroupEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowDownAZ,
  ArrowDownZA,
  CirclePlus,
  Eye,
  EyeOff,
  FileText,
  Pencil,
  StickyNote,
  Trash2,
} from 'lucide-react';

import { toast } from '#components/ui/Toast';
import { DeleteGroupDialog } from '#features/budget/DeleteGroupDialog';
import { send } from '#lib/backend';
import { useBudgetActions } from '#lib/budget';
import { useCategoryActions } from '#lib/categories';

import { NameSheet } from './NameSheet';
import { NotesSheet } from './NotesSheet';
import { Sheet } from './Sheet';
import { SheetAction } from './SheetAction';

/**
 * Group ⋮ sheet in Edit budget mode (YNAB's group "Details") with desktop's
 * mobile group menu: notes, sort A→Z / Z→A, overwrite with templates.
 */
export function GroupActionsSheet({
  group,
  month,
  onAddCategory,
  onClose,
}: {
  group: CategoryGroupEntity;
  /** Budget month for "Overwrite with templates". */
  month: string;
  onAddCategory: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { updateGroup } = useCategoryActions();
  const budgetActions = useBudgetActions();
  const [mode, setMode] = useState<'menu' | 'rename' | 'delete' | 'notes'>(
    'menu',
  );
  const sort = async (direction: 'asc' | 'desc') => {
    onClose();
    await send('categories-sort', { groupId: group.id, direction });
    await queryClient.invalidateQueries({ queryKey: ['categories'] });
  };
  if (mode === 'rename') {
    return (
      <NameSheet
        title={t('Rename category group')}
        initial={group.name}
        onSave={name => updateGroup.mutate({ id: group.id, name })}
        onClose={onClose}
      />
    );
  }
  if (mode === 'notes') {
    return <NotesSheet id={group.id} title={group.name} onClose={onClose} />;
  }
  if (mode === 'delete') {
    return <DeleteGroupDialog group={group} opened onClose={onClose} />;
  }
  return (
    <Sheet opened onClose={onClose} title={group.name}>
      <div className="pb-[max(12px,env(safe-area-inset-bottom))]">
        <SheetAction
          icon={<CirclePlus className="size-4" />}
          onClick={() => {
            onClose();
            onAddCategory();
          }}
        >
          <Trans>Add category</Trans>
        </SheetAction>
        <SheetAction
          icon={<Pencil className="size-4" />}
          onClick={() => setMode('rename')}
        >
          <Trans>Rename category group</Trans>
        </SheetAction>
        <SheetAction
          icon={<StickyNote className="size-4" />}
          onClick={() => setMode('notes')}
        >
          <Trans>Edit notes</Trans>
        </SheetAction>
        <SheetAction
          icon={<ArrowDownAZ className="size-4" />}
          onClick={() => void sort('asc')}
        >
          {t('Sort categories A → Z')}
        </SheetAction>
        <SheetAction
          icon={<ArrowDownZA className="size-4" />}
          onClick={() => void sort('desc')}
        >
          {t('Sort categories Z → A')}
        </SheetAction>
        {!group.is_income && (
          <SheetAction
            icon={<FileText className="size-4" />}
            onClick={() => {
              onClose();
              void budgetActions.applyGroupTemplates
                .mutateAsync({
                  month,
                  categories: (group.categories ?? [])
                    .filter(c => !c.hidden)
                    .map(c => c.id),
                })
                .then(() =>
                  toast(
                    t('Applied templates to {{name}}', { name: group.name }),
                    { tone: 'success' },
                  ),
                );
            }}
          >
            <Trans>Overwrite with templates</Trans>
          </SheetAction>
        )}
        {!group.is_income && (
          <SheetAction
            icon={
              group.hidden ? (
                <Eye className="size-4" />
              ) : (
                <EyeOff className="size-4" />
              )
            }
            onClick={() => {
              updateGroup.mutate({ id: group.id, hidden: !group.hidden });
              onClose();
            }}
          >
            {group.hidden ? t('Show category group') : t('Hide category group')}
          </SheetAction>
        )}
        <SheetAction
          danger
          icon={<Trash2 className="size-4" />}
          onClick={() => setMode('delete')}
        >
          <Trans>Delete category group</Trans>
        </SheetAction>
      </div>
    </Sheet>
  );
}

import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Deleting a category with transactions or budgeted amounts requires choosing
// where they go, like Actual's "confirm-category-delete" modal.
import type { CategoryEntity } from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';

import { CategoryPicker } from '#components/pickers/CategoryPicker';
import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { Field } from '#components/ui/Input';
import { send } from '#lib/backend';
import { useCategoryActions } from '#lib/categories';

export function DeleteCategoryDialog({
  category,
  opened,
  onClose,
}: {
  category: CategoryEntity;
  opened: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [transferId, setTransferId] = useState<string | null>(null);
  const { deleteCategory } = useCategoryActions();
  // Same check as desktop: any transactions or any non-zero budgeted month.
  const { data: needsTransfer = false, isFetching: checking } = useQuery({
    staleTime: 0,
    queryKey: ['transactions', 'must-category-transfer', category.id],
    enabled: opened,
    queryFn: () => send('must-category-transfer', { id: category.id }),
  });
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={t('Delete category')}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="danger-solid"
            disabled={checking || (needsTransfer && !transferId)}
            onClick={() => {
              deleteCategory.mutate({ id: category.id, transferId });
              onClose();
            }}
          >
            <Trans>Delete</Trans>
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-[13px]">
        {needsTransfer ? (
          <>
            <p>
              {t(
                '"{{name}}" has transactions or budgeted amounts. Choose a category to transfer them to before deleting it.',
                { name: category.name },
              )}
            </p>
            <Field label={t('Transfer to')}>
              <CategoryPicker
                value={transferId}
                onChange={setTransferId}
                excludeIds={[category.id]}
                includeIncome={!!category.is_income}
              />
            </Field>
          </>
        ) : (
          <p>
            {t('Delete "{{name}}"? This cannot be undone except with Undo.', {
              name: category.name,
            })}
          </p>
        )}
      </div>
    </Dialog>
  );
}

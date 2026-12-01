import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { CategoryGroupEntity } from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';

import { CategoryPicker } from '#components/pickers/CategoryPicker';
import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { Field } from '#components/ui/Input';
import { send } from '#lib/backend';
import { useCategoryActions } from '#lib/categories';

export function DeleteGroupDialog({
  group,
  opened,
  onClose,
}: {
  group: CategoryGroupEntity;
  opened: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [transferId, setTransferId] = useState<string | null>(null);
  const { deleteGroup } = useCategoryActions();
  const ids = (group.categories ?? []).map(c => c.id);
  // Same check as desktop: any category with transactions or a non-zero
  // budgeted month forces a transfer so no money silently disappears.
  const { data: needsTransfer = false, isFetching: checking } = useQuery({
    staleTime: 0,
    queryKey: ['transactions', 'must-category-transfer', 'group', group.id],
    enabled: opened && ids.length > 0,
    queryFn: async () => {
      for (const id of ids) {
        if (await send('must-category-transfer', { id })) return true;
      }
      return false;
    },
  });
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={t('Delete category group')}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="danger-solid"
            disabled={checking || (needsTransfer && !transferId)}
            onClick={() => {
              deleteGroup.mutate({ id: group.id, transferId });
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
                'Categories in "{{name}}" have transactions or budgeted amounts. Choose a category to transfer them to.',
                { name: group.name },
              )}
            </p>
            <Field label={t('Transfer to')}>
              <CategoryPicker
                value={transferId}
                onChange={setTransferId}
                excludeIds={ids}
                includeIncome={!!group.is_income}
              />
            </Field>
          </>
        ) : (
          <p>
            {t('Delete "{{name}}" and its categories?', { name: group.name })}
          </p>
        )}
      </div>
    </Dialog>
  );
}

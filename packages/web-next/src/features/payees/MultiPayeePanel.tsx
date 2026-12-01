import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { PayeeEntity } from '@actual-app/core/types/models';

import { ComboboxField } from '#components/pickers/Combobox';
import { Button } from '#components/ui/Button';
import { InspectorCard } from '#features/budget/InspectorCard';

import { useLearnCategoriesEnabled, usePayeeActions } from './lib';

/** Several payees selected: merge into one, favorite, or delete (Actual). */
export function MultiPayeePanel({
  payees,
  onDone,
}: {
  payees: PayeeEntity[];
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const actions = usePayeeActions();
  const [target, setTarget] = useState<string | null>(payees[0]?.id ?? null);
  const plain = payees.filter(p => !p.transfer_acct);
  const learningEnabled = useLearnCategoriesEnabled();
  // Desktop toggles: if every selected payee already has it, turn it off.
  const allFavorite = plain.length > 0 && plain.every(p => p.favorite);
  const allLearn =
    plain.length > 0 && plain.every(p => p.learn_categories !== false);
  return (
    <div className="space-y-3">
      <div className="px-1">
        <div className="text-[18px] font-bold">
          {t('{{count}} payees selected', { count: payees.length })}
        </div>
        <div className="truncate text-[12px] text-ink-muted">
          {payees.map(p => p.name).join(', ')}
        </div>
      </div>
      <InspectorCard title={t('Merge')}>
        <p className="mb-2 text-[13px] text-ink-muted">
          <Trans>
            Merging moves all transactions and rules to the payee you keep.
          </Trans>
        </p>
        <div className="flex gap-2">
          <ComboboxField
            options={plain.map(p => ({ value: p.id, label: p.name }))}
            value={target}
            onChange={setTarget}
          />
          <Button
            variant="primary"
            disabled={!target || plain.length < 2}
            onClick={() => {
              if (!target) return;
              actions.merge.mutate({
                targetId: target,
                mergeIds: plain.map(p => p.id).filter(id => id !== target),
              });
              onDone();
            }}
          >
            <Trans>Merge</Trans>
          </Button>
        </div>
      </InspectorCard>
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={!plain.length}
          onClick={() =>
            actions.update.mutate(
              plain.map(p => ({ id: p.id, favorite: !allFavorite })),
            )
          }
        >
          {allFavorite ? t('Unfavorite') : t('Favorite')}
        </Button>
        {learningEnabled && (
          <Button
            disabled={!plain.length}
            onClick={() =>
              actions.update.mutate(
                plain.map(p => ({ id: p.id, learn_categories: !allLearn })),
              )
            }
          >
            {allLearn ? t('Disable learning') : t('Enable learning')}
          </Button>
        )}
        <Button
          variant="danger"
          disabled={!plain.length}
          onClick={() => {
            actions.remove.mutate(plain.map(p => p.id));
            onDone();
          }}
        >
          <Trans>Delete all</Trans>
        </Button>
      </div>
    </div>
  );
}

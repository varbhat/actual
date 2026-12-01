import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { CategoryEntity } from '@actual-app/core/types/models';

import { useCategoryOptions } from '#components/pickers/useCategoryOptions';
import { MoneyPill } from '#components/ui/MoneyPill';
import { cell, useBudgetActions } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';
import { formatMoney } from '#lib/format';

import { AmountKeypadSheet } from './AmountKeypadSheet';
import { FullPicker } from './FullPicker';
import { Sheet } from './Sheet';
import { SheetRow } from './SheetRow';
import { undoToast } from './undoToast';

/** YNAB's "Cover overspending" flow: pick an overspent category, then where the money comes from. */
export function CoverSheet({
  opened,
  onClose,
  month,
  overspent,
  data,
}: {
  opened: boolean;
  onClose: () => void;
  month: string;
  overspent: CategoryEntity[];
  data?: BudgetMonth;
}) {
  const { t } = useTranslation();
  const a = useBudgetActions();
  const [target, setTarget] = useState<CategoryEntity | null>(null);
  const [from, setFrom] = useState<string | null>(null);
  const options = useCategoryOptions({
    month,
    excludeIds: target ? [target.id] : [],
  });
  return (
    <>
      <Sheet
        opened={opened && !target}
        onClose={onClose}
        title={
          overspent.length === 1
            ? t('1 overspent category')
            : t('{{count}} overspent categories', { count: overspent.length })
        }
      >
        <p className="px-3 pb-2 text-[13px] text-ink-muted">
          <Trans>Select a category to cover its overspending.</Trans>
        </p>
        <div className="space-y-1 pb-2">
          {overspent.map(c => (
            <SheetRow
              key={c.id}
              onClick={() => setTarget(c)}
              right={
                <MoneyPill
                  readOnly
                  tone="overspent"
                  amount={data?.get(cell.balance(c.id)) ?? 0}
                />
              }
            >
              {c.name}
            </SheetRow>
          ))}
        </div>
      </Sheet>
      {target && !from && (
        <FullPicker
          title={t('Cover {{name}} from', { name: target.name })}
          options={options}
          value={null}
          onClose={() => setTarget(null)}
          onPick={setFrom}
        />
      )}
      {target && from && (
        <AmountKeypadSheet
          title={t('Cover {{name}}', { name: target.name })}
          hint={t('Overspent by {{amount}}', {
            amount: formatMoney(-(data?.get(cell.balance(target.id)) ?? 0)),
          })}
          initial={-(data?.get(cell.balance(target.id)) ?? 0)}
          onClose={() => {
            const left = overspent.filter(c => c.id !== target.id);
            setFrom(null);
            setTarget(null);
            if (!left.length) onClose();
          }}
          onDone={amount => {
            const name = target.name;
            void a.coverOverspending
              .mutateAsync({ month, to: target.id, from, amount })
              .then(() =>
                undoToast(t('Covered {{name}}', { name }), t('Undo')),
              );
          }}
        />
      )}
    </>
  );
}

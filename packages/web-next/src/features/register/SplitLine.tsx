import { useTranslation } from 'react-i18next';

import { CircleMinus } from 'lucide-react';

import { CategoryPicker } from '#components/pickers/CategoryPicker';
import { cn } from '#components/ui/cn';

import type { EditorDraft } from './draft';

export function SplitLine({
  index,
  split,
  showAccount,
  columns,
  field,
  onChange,
  onRemove,
}: {
  index: number;
  split: EditorDraft['splits'][number];
  showAccount: boolean;
  columns: string;
  field: string;
  onChange: (patch: Partial<EditorDraft['splits'][number]>) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation();
  return (
    // Own grid per line: CSS `order` (column manager) sorts within a grid, so
    // split lines can't share the parent's grid. order:100 keeps them below it.
    <div
      className="col-span-full grid items-center gap-y-1"
      style={{ gridTemplateColumns: columns, order: 100 }}
    >
      <div />
      <div data-col="date" className="flex justify-end pr-2">
        <button
          type="button"
          aria-label={t('Remove split {{n}}', { n: index + 1 })}
          onClick={onRemove}
          className="text-primary hover:text-danger"
        >
          <CircleMinus className="size-4" />
        </button>
      </div>
      {showAccount && <div data-col="account" />}
      <div data-col="payee" />
      <div data-col="group" />
      <div data-col="category" className="pr-1">
        <CategoryPicker
          value={split.category}
          onChange={v => onChange({ category: v })}
          includeIncome
        />
      </div>
      <div className="pr-1" data-col="notes">
        <input
          aria-label={t('Notes')}
          placeholder={t('Notes')}
          value={split.notes}
          onChange={e => onChange({ notes: e.target.value })}
          className={field}
        />
      </div>
      <div data-col="payment" className="pr-1">
        <input
          aria-label={t('Payment')}
          inputMode="decimal"
          value={split.payment}
          onChange={e =>
            onChange({
              payment: e.target.value,
              deposit: e.target.value ? '' : split.deposit,
            })
          }
          className={cn(field, 'text-right tabular-nums')}
        />
      </div>
      <div data-col="deposit" className="pr-1">
        <input
          aria-label={t('Deposit')}
          inputMode="decimal"
          value={split.deposit}
          onChange={e =>
            onChange({
              deposit: e.target.value,
              payment: e.target.value ? '' : split.payment,
            })
          }
          className={cn(field, 'text-right tabular-nums')}
        />
      </div>
      <div data-col="balance" />
      <div data-col="cleared" />
    </div>
  );
}

import { useTranslation } from 'react-i18next';

import type { BudgetFilter } from '#features/budget/budgetFilter';

import { Sheet } from './Sheet';
import { SheetRow } from './SheetRow';

/** YNAB's "Views" bottom sheet: which categories the budget shows. */
export function ViewsSheet({
  opened,
  onClose,
  value,
  onChange,
}: {
  opened: boolean;
  onClose: () => void;
  value: BudgetFilter;
  onChange: (f: BudgetFilter) => void;
}) {
  const { t } = useTranslation();
  const views: Array<[BudgetFilter, string]> = [
    ['all', t('All')],
    ['underfunded', t('Underfunded')],
    ['overfunded', t('Overfunded')],
    ['available', t('Money available')],
    ['overspent', t('Overspent')],
  ];
  return (
    <Sheet opened={opened} onClose={onClose} title={t('Views')}>
      <div className="space-y-1 pb-2">
        {views.map(([k, label]) => (
          <SheetRow
            key={k}
            onClick={() => {
              onChange(k);
              onClose();
            }}
            right={
              <input
                type="radio"
                readOnly
                checked={value === k}
                className="pointer-events-none size-4 accent-[var(--color-primary)]"
              />
            }
          >
            {label}
          </SheetRow>
        ))}
      </div>
    </Sheet>
  );
}

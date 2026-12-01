import { useTranslation } from 'react-i18next';

import { cell, useBudgetMonth } from '#lib/budget';
import { useCategories } from '#lib/data';

import type { ComboOption } from './Combobox';
import { Balance } from './PickerBalance';

export function useCategoryOptions({
  month,
  includeIncome = false,
  includeToBudget = false,
  excludeIds = [],
  showBalances = true,
}: {
  month?: string;
  includeIncome?: boolean;
  includeToBudget?: boolean;
  excludeIds?: string[];
  showBalances?: boolean;
}): ComboOption[] {
  const { t } = useTranslation();
  const { data } = useCategories();
  const { data: budget } = useBudgetMonth(month ?? '');
  const options: ComboOption[] = [];
  if (includeToBudget) {
    options.push({
      value: 'to-budget',
      label: t('To Budget'),
      group: t('Inflow'),
      right:
        budget && showBalances ? (
          <Balance amount={budget.get('to-budget')} />
        ) : undefined,
    });
  }
  for (const group of data?.grouped ?? []) {
    if (group.is_income && !includeIncome) continue;
    for (const category of group.categories ?? []) {
      if (excludeIds.includes(category.id) || category.hidden) continue;
      options.push({
        value: category.id,
        label: category.name,
        group: group.name,
        right:
          budget && showBalances && !group.is_income ? (
            <Balance amount={budget.get(cell.balance(category.id))} />
          ) : undefined,
      });
    }
  }
  return options;
}

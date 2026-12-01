import { useTranslation } from 'react-i18next';

import type { CategoryGroupEntity } from '@actual-app/core/types/models';
import { TriangleAlert } from 'lucide-react';

import { cn } from '#components/ui/cn';
import type { BudgetMonth } from '#lib/budget';

import { matchesBudgetFilter } from './budgetFilter';
import type { BudgetFilter } from './budgetFilter';

/** YNAB's view chips above the budget table, with an "N Overspent" chip first when relevant. */
export function BudgetFilterChips({
  value,
  onChange,
  groups,
  data,
}: {
  value: BudgetFilter;
  onChange: (f: BudgetFilter) => void;
  groups: CategoryGroupEntity[];
  data?: BudgetMonth;
}) {
  const { t } = useTranslation();
  const expense = groups
    .filter(g => !g.is_income && !g.hidden)
    .flatMap(g => (g.categories ?? []).filter(c => !c.hidden));
  const overspent = expense.filter(c =>
    matchesBudgetFilter('overspent', data, c.id),
  ).length;
  const chip = (f: BudgetFilter, label: string, tone?: 'danger') => (
    <button
      key={f}
      type="button"
      aria-pressed={value === f}
      onClick={() => onChange(value === f && f !== 'all' ? 'all' : f)}
      className={cn(
        'flex h-7 items-center gap-1 rounded-md px-2.5 text-[13px] font-medium',
        value === f
          ? tone === 'danger'
            ? 'bg-danger text-white'
            : 'bg-primary text-white'
          : tone === 'danger'
            ? 'bg-danger-soft text-danger hover:bg-danger-soft-hover'
            : 'bg-surface-2 text-ink hover:bg-line',
      )}
    >
      {tone === 'danger' && <TriangleAlert className="size-3.5" />}
      {label}
    </button>
  );
  return (
    <div
      role="group"
      aria-label={t('Budget view')}
      className="flex flex-wrap gap-1.5"
    >
      {overspent > 0 &&
        chip(
          'overspent',
          t('{{count}} Overspent', { count: overspent }),
          'danger',
        )}
      {chip('all', t('All'))}
      {chip('underfunded', t('Underfunded'))}
      {chip('overfunded', t('Overfunded'))}
      {chip('available', t('Money available'))}
    </div>
  );
}

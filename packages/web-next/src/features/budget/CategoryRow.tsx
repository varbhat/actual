import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { CategoryEntity } from '@actual-app/core/types/models';
import { ArrowRight } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { MoneyPill } from '#components/ui/MoneyPill';
import { cell } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';
import { formatMoney } from '#lib/format';

import { ActivityPopover } from './ActivityPopover';
import { BalancePopover } from './BalancePopover';
import { balanceTone } from './balanceTone';
import { BudgetedCell } from './BudgetedCell';
import { CategoryEditPopover } from './CategoryEditPopover';
import { goalInfo } from './goal';
import { ProgressBar } from './ProgressBar';
import { useBudgetDnd } from './useBudgetDnd';

export function CategoryRow({
  category,
  month,
  data,
  selected,
  onSelect,
  hiddenGroup,
  showProgress,
}: {
  category: CategoryEntity;
  month: string;
  data?: BudgetMonth;
  selected: boolean;
  onSelect: () => void;
  hiddenGroup: boolean;
  showProgress: boolean;
}) {
  const { t } = useTranslation();
  const balance = data?.get(cell.balance(category.id)) ?? 0;
  const spent = data?.get(cell.spent(category.id)) ?? 0;
  const carryover = data?.raw(cell.carryover(category.id)) === 1;
  const goal = goalInfo(data, category.id);
  const tone = balanceTone(data, category.id);
  const [renaming, setRenaming] = useState(false);
  const dnd = useBudgetDnd('category', category.id, category.group);
  return (
    <div
      {...dnd.handleProps}
      {...dnd.dropProps}
      role="row"
      data-tour="category"
      aria-selected={selected}
      onClick={onSelect}
      className={cn(
        'grid min-h-12 grid-cols-[minmax(220px,1fr)_130px_130px_150px] items-center border-b border-line pr-4 text-[15px] transition-colors',
        selected ? 'bg-row-selected' : 'hover:bg-surface/70',
        (category.hidden || hiddenGroup) && 'opacity-55',
        dnd.isOver && 'shadow-[inset_0_2px_0_var(--color-primary)]',
      )}
    >
      <div role="cell" className="min-w-0 py-1.5 pr-3 pl-9">
        <div className="flex items-center gap-2">
          <CategoryEditPopover
            category={category}
            opened={renaming}
            onChange={setRenaming}
          >
            <button
              type="button"
              onClick={e => {
                if (selected) {
                  e.stopPropagation();
                  setRenaming(true);
                }
              }}
              className={cn(
                'min-w-0 truncate text-left',
                selected && 'underline decoration-ink-faint underline-offset-2',
              )}
            >
              {category.name}
            </button>
          </CategoryEditPopover>
          {goal && (
            <span
              className={cn(
                'ml-auto shrink-0 text-[12px] font-medium',
                goal.diff < 0 ? 'text-warning' : 'text-ink-muted',
              )}
            >
              {goal.diff < 0
                ? t('{{amount}} more needed', {
                    amount: formatMoney(-goal.diff),
                  })
                : goal.diff > 0
                  ? t('Overfunded')
                  : t('Funded')}
            </span>
          )}
        </div>
        {showProgress && (
          <ProgressBar
            goal={goal}
            balance={balance}
            spent={spent}
            budgeted={data?.get(cell.budgeted(category.id)) ?? 0}
          />
        )}
      </div>
      <BudgetedCell
        month={month}
        categoryId={category.id}
        value={data?.get(cell.budgeted(category.id)) ?? 0}
      />
      <div
        role="cell"
        className="text-right"
        onClick={e => e.stopPropagation()}
      >
        <ActivityPopover month={month} category={category}>
          <button
            type="button"
            className="rounded px-1 text-[14px] text-ink-muted tabular-nums hover:text-primary hover:underline"
          >
            <span className="privacy-blur">{formatMoney(spent)}</span>
          </button>
        </ActivityPopover>
      </div>
      <div
        role="cell"
        className="flex items-center justify-end gap-1.5"
        onClick={e => e.stopPropagation()}
      >
        {carryover && (
          <ArrowRight
            aria-label={t('Rollover overspending')}
            className="size-3.5 text-ink-faint"
          />
        )}
        <BalancePopover month={month} category={category} balance={balance}>
          <MoneyPill amount={balance} tone={tone} />
        </BalancePopover>
      </div>
    </div>
  );
}

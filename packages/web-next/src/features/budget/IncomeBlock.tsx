import { Trans, useTranslation } from 'react-i18next';

import type { CategoryGroupEntity } from '@actual-app/core/types/models';

import { cn } from '#components/ui/cn';
import { cell } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';
import { formatMoney } from '#lib/format';

import { ActivityPopover } from './ActivityPopover';
import { AddCategoryButton } from './AddCategoryButton';
import { AddCategoryPopover } from './AddCategoryPopover';
import { Amount } from './BudgetAmount';
import { BudgetedCell } from './BudgetedCell';
import type { BudgetSelection } from './BudgetTable';
import { CategoryEditPopover } from './CategoryEditPopover';
import { GroupEditPopover } from './GroupEditPopover';

export function IncomeBlock({
  group,
  month,
  data,
  tracking,
  selection,
  onSelect,
  showHidden,
}: {
  group: CategoryGroupEntity;
  month: string;
  data?: BudgetMonth;
  tracking: boolean;
  selection: BudgetSelection;
  onSelect: (s: BudgetSelection) => void;
  showHidden: boolean;
}) {
  const { t } = useTranslation();
  const categories = (group.categories ?? []).filter(
    c => showHidden || !c.hidden,
  );
  return (
    <div role="rowgroup" className="mt-6">
      <div
        role="row"
        className="group/row grid h-10 grid-cols-[minmax(220px,1fr)_130px_130px_150px] items-center border-y border-line bg-band pr-4 font-semibold"
      >
        <div role="cell" className="flex items-center gap-1.5 pl-3">
          <GroupEditPopover group={group}>
            <button
              type="button"
              className="rounded px-1 text-[15px] hover:underline"
            >
              {group.name}
            </button>
          </GroupEditPopover>
          <AddCategoryPopover groupId={group.id} isIncome>
            <AddCategoryButton />
          </AddCategoryPopover>
        </div>
        <div
          role="columnheader"
          className="text-right text-[11px] tracking-[0.06em] text-ink-muted uppercase"
        >
          {tracking ? t('Budgeted') : ''}
        </div>
        <div
          role="columnheader"
          className="text-right text-[11px] tracking-[0.06em] text-ink-muted uppercase"
        >
          <Trans>Received</Trans>
        </div>
        <Amount
          role="cell"
          value={data?.get(tracking ? 'total-income' : 'total-income')}
        />
      </div>
      {categories.map(category => (
        <div
          key={category.id}
          role="row"
          aria-selected={selection?.id === category.id}
          onClick={() => onSelect({ type: 'category', id: category.id })}
          className={cn(
            'grid h-11 grid-cols-[minmax(220px,1fr)_130px_130px_150px] items-center border-b border-line pr-4',
            selection?.id === category.id
              ? 'bg-row-selected'
              : 'hover:bg-surface/70',
            category.hidden && 'opacity-55',
          )}
        >
          <div role="cell" className="truncate pl-9">
            <CategoryEditPopover category={category}>
              <button type="button" className="truncate text-left">
                {category.name}
              </button>
            </CategoryEditPopover>
          </div>
          {tracking ? (
            <BudgetedCell
              month={month}
              categoryId={category.id}
              value={data?.get(cell.budgeted(category.id)) ?? 0}
            />
          ) : (
            <div />
          )}
          <div
            role="cell"
            className="text-right"
            onClick={e => e.stopPropagation()}
          >
            <ActivityPopover month={month} category={category}>
              <button
                type="button"
                className="rounded px-1 text-[13px] tabular-nums hover:text-primary hover:underline"
              >
                <span className="privacy-blur">
                  {formatMoney(data?.get(cell.spent(category.id)) ?? 0)}
                </span>
              </button>
            </ActivityPopover>
          </div>
          <div />
        </div>
      ))}
    </div>
  );
}

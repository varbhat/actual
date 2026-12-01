import { useTranslation } from 'react-i18next';

import type { CategoryGroupEntity } from '@actual-app/core/types/models';
import { ChevronDown, ChevronRight } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { cell } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';

import { AddCategoryButton } from './AddCategoryButton';
import { AddCategoryPopover } from './AddCategoryPopover';
import { Amount } from './BudgetAmount';
import { matchesBudgetFilter } from './budgetFilter';
import type { BudgetFilter } from './budgetFilter';
import type { BudgetSelection } from './BudgetTable';
import { CategoryRow } from './CategoryRow';
import { GroupEditPopover } from './GroupEditPopover';
import { GroupNoteIcon } from './GroupNoteIcon';
import { useBudgetDnd } from './useBudgetDnd';

export function GroupBlock({
  group,
  month,
  data,
  collapsed,
  onToggle,
  selection,
  onSelect,
  showHidden,
  showProgress,
  filter = 'all',
}: {
  group: CategoryGroupEntity;
  month: string;
  data?: BudgetMonth;
  collapsed: boolean;
  onToggle: () => void;
  selection: BudgetSelection;
  onSelect: (s: BudgetSelection) => void;
  showHidden: boolean;
  showProgress: boolean;
  filter?: BudgetFilter;
}) {
  const { t } = useTranslation();
  const dnd = useBudgetDnd('group', group.id, group.id);
  const categories = (group.categories ?? []).filter(
    c => (showHidden || !c.hidden) && matchesBudgetFilter(filter, data, c.id),
  );
  if (filter !== 'all' && categories.length === 0) return null;
  return (
    <div role="rowgroup">
      <div
        {...dnd.handleProps}
        {...dnd.dropProps}
        role="row"
        className={cn(
          'group/row grid h-10 grid-cols-[minmax(220px,1fr)_130px_130px_150px] items-center border-b border-line bg-band pr-4 font-semibold',
          group.hidden && 'opacity-55',
          dnd.isOver && 'shadow-[inset_0_2px_0_var(--color-primary)]',
        )}
      >
        <div role="cell" className="flex min-w-0 items-center gap-1.5 pl-2">
          <button
            type="button"
            aria-expanded={!collapsed}
            aria-label={t('Toggle group')}
            onClick={onToggle}
            className="rounded p-1 text-ink-muted hover:bg-surface-2"
          >
            {collapsed ? (
              <ChevronRight className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </button>
          <GroupEditPopover group={group} month={month}>
            <button
              type="button"
              className="min-w-0 truncate rounded px-1 text-left text-[15px] hover:underline"
            >
              {group.name}
            </button>
          </GroupEditPopover>
          <GroupNoteIcon groupId={group.id} />
          <AddCategoryPopover groupId={group.id}>
            <AddCategoryButton />
          </AddCategoryPopover>
        </div>
        <Amount role="cell" value={data?.get(cell.groupBudgeted(group.id))} />
        <Amount role="cell" value={data?.get(cell.groupSpent(group.id))} />
        <Amount role="cell" value={data?.get(cell.groupBalance(group.id))} />
      </div>
      {!collapsed &&
        categories.map(category => (
          <CategoryRow
            key={category.id}
            category={category}
            month={month}
            data={data}
            selected={
              selection?.type === 'category' && selection.id === category.id
            }
            onSelect={() => onSelect({ type: 'category', id: category.id })}
            hiddenGroup={!!group.hidden}
            showProgress={showProgress}
          />
        ))}
    </div>
  );
}

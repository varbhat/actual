import { useState } from 'react';

import { useBudgetMonth } from '#lib/budget';
import { useCategories } from '#lib/data';
import { useGlobalPrefs } from '#lib/prefs';
import { useLocalState } from '#lib/ui-state';

import type { BudgetFilter } from './budgetFilter';
import { BudgetFilterChips } from './BudgetFilterChips';
import { BudgetTable } from './BudgetTable';
import type { BudgetSelection } from './BudgetTable';
import { BudgetToolbar } from './BudgetToolbar';
import { CategoryInspector } from './CategoryInspector';
import { useCategoryExpandedState } from './ExpandCategoriesButton';
import {
  MAX_BUDGET_MONTHS,
  monthsShown,
  numPossibleMonths,
} from './monthCount';
import { MonthHeader } from './MonthHeader';
import { MonthSummary } from './MonthSummary';
import { MultiMonthTable } from './MultiMonthTable';
import { ToBudgetCard } from './ToBudgetCard';
import { useElementWidth } from './useElementWidth';
import { useMonthKeys } from './useMonthKeys';

export function BudgetPage({ month }: { month: string }) {
  useMonthKeys(month);
  const { data: categories } = useCategories();
  const { data } = useBudgetMonth(month);
  const [selection, setSelection] = useState<BudgetSelection>(null);
  const [filter, setFilter] = useState<BudgetFilter>('all');
  const [showHidden, setShowHidden] = useLocalState(
    'budget-show-hidden',
    false,
  );
  const [showProgress, setShowProgress] = useLocalState(
    'budget-show-progress',
    true,
  );
  const prefs = useGlobalPrefs();
  const expanded = useCategoryExpandedState();
  const [measureRef, width] = useElementWidth<HTMLDivElement>();
  // Until measured, assume everything fits to avoid a 1-month flash.
  const monthsPossible =
    width > 0
      ? numPossibleMonths(width, 200 + 100 * expanded)
      : MAX_BUDGET_MONTHS;
  const shown = monthsShown(prefs.maxMonths, monthsPossible);
  const selected = selection
    ? categories?.list.find(c => c.id === selection.id)
    : undefined;

  return (
    <div className="flex h-full flex-col">
      <header className="flex min-h-[76px] shrink-0 flex-wrap items-center gap-x-8 gap-y-3 border-b border-line px-6 py-3">
        <MonthHeader month={month} />
        <ToBudgetCard month={month} data={data} />
      </header>
      <div ref={measureRef} className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          {shown === 1 && (
            <div className="border-b border-line px-6 py-2">
              <BudgetFilterChips
                value={filter}
                onChange={setFilter}
                groups={categories?.grouped ?? []}
                data={data}
              />
            </div>
          )}
          <BudgetToolbar
            month={month}
            showHidden={showHidden}
            onShowHidden={setShowHidden}
            showProgress={showProgress}
            onShowProgress={setShowProgress}
            monthsShown={shown}
            monthsPossible={monthsPossible}
          />
          <div
            className="scrollbar-thin min-h-0 flex-1 overflow-auto"
            onClick={e => e.target === e.currentTarget && setSelection(null)}
          >
            {shown > 1 ? (
              <MultiMonthTable
                month={month}
                count={shown}
                groups={categories?.grouped ?? []}
                showHidden={showHidden}
              />
            ) : (
              <BudgetTable
                month={month}
                groups={categories?.grouped ?? []}
                data={data}
                selection={selection}
                onSelect={setSelection}
                showHidden={showHidden}
                showProgress={showProgress}
                filter={filter}
                onClearFilter={() => setFilter('all')}
              />
            )}
          </div>
        </div>
        <aside
          className={
            shown > 1
              ? 'hidden'
              : 'scrollbar-thin hidden w-[340px] shrink-0 overflow-y-auto border-l border-line bg-surface p-4 xl:block'
          }
        >
          {selected ? (
            <CategoryInspector month={month} category={selected} data={data} />
          ) : (
            <MonthSummary month={month} data={data} />
          )}
        </aside>
      </div>
    </div>
  );
}

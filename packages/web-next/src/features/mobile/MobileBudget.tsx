import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// YNAB app "Plan" tab with Actual's budget: header with views / edit / menu,
// To Budget bar with its actions, an overspent task card, collapsible group
// cards, and tap a category to budget it with the keypad in place.
import * as monthUtils from '@actual-app/core/shared/months';
import type { CategoryEntity } from '@actual-app/core/types/models';
import { useNavigate } from '@tanstack/react-router';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ListFilter,
  MoreVertical,
  Pencil,
  TriangleAlert,
} from 'lucide-react';

import { cn } from '#components/ui/cn';
import { MoneyPill } from '#components/ui/MoneyPill';
import { balanceTone } from '#features/budget/balanceTone';
import { matchesBudgetFilter } from '#features/budget/budgetFilter';
import type { BudgetFilter } from '#features/budget/budgetFilter';
import { goalInfo } from '#features/budget/goal';
import { ProgressBar } from '#features/budget/ProgressBar';
import { cell, useBudgetMonth, useBudgetType } from '#lib/budget';
import { useCategories } from '#lib/data';
import { formatMoney, monthLabel } from '#lib/format';
import { useLocalState } from '#lib/ui-state';

import { BudgetSheet } from './BudgetSheet';
import { CoverSheet } from './CoverSheet';
import { MobileBudgetMenu } from './MobileBudgetMenu';
import { MobileHeader } from './MobileHeader';
import { NotesSheet } from './NotesSheet';
import { PullToRefresh } from './PullToRefresh';
import { ToBudgetSheet } from './ToBudgetSheet';
import { UncategorizedBanner } from './UncategorizedBanner';
import { ViewsSheet } from './ViewsSheet';

const headerButton = 'rounded-full p-2 hover:bg-shell-hover';

export function MobileBudget({ month }: { month: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const type = useBudgetType();
  const { data } = useBudgetMonth(month);
  const { data: cats } = useCategories();
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(
    null,
  );
  const [sheet, setSheet] = useState<
    'menu' | 'views' | 'tobudget' | 'cover' | 'notes' | null
  >(null);
  const [filter, setFilter] = useState<BudgetFilter>('all');
  const [showProgress, setShowProgress] = useLocalState(
    'mobile-budget-progress',
    true,
  );
  const [showHidden, setShowHidden] = useLocalState(
    'mobile-budget-show-hidden',
    false,
  );
  // Desktop's `mobile.showSpentColumn` local pref: tap the column header.
  const [showSpent, setShowSpent] = useLocalState(
    'mobile.showSpentColumn',
    false,
  );
  const [collapsed, setCollapsed] = useLocalState<string[]>(
    'mobile-budget-collapsed',
    [],
  );
  const toBudget = data?.get('to-budget') ?? 0;
  const go = (m: string) =>
    void navigate({ to: '/budget/$month', params: { month: m } });
  const groups = (cats?.grouped ?? []).filter(g => showHidden || !g.hidden);
  const visible = (c: CategoryEntity) =>
    (showHidden || !c.hidden) && matchesBudgetFilter(filter, data, c.id);
  const overspent = groups
    .filter(g => !g.is_income)
    .flatMap(g =>
      (g.categories ?? []).filter(
        c => !c.hidden && matchesBudgetFilter('overspent', data, c.id),
      ),
    );
  const allCollapsed =
    groups.length > 0 && groups.every(g => collapsed.includes(g.id));
  const current = monthUtils.currentMonth();
  return (
    <div className="flex h-full flex-col">
      <MobileHeader
        actions={
          <span className="flex">
            <button
              type="button"
              aria-label={t('Views')}
              onClick={() => setSheet('views')}
              className={headerButton}
            >
              <ListFilter
                className={cn('size-5', filter !== 'all' && 'text-rta')}
              />
            </button>
            <button
              type="button"
              aria-label={t('Edit budget')}
              onClick={() => void navigate({ to: '/budget/edit' })}
              className={headerButton}
            >
              <Pencil className="size-5" />
            </button>
            <button
              type="button"
              aria-label={t('Budget menu')}
              onClick={() => setSheet('menu')}
              className={headerButton}
            >
              <MoreVertical className="size-5" />
            </button>
          </span>
        }
        title={
          <span className="flex items-center gap-0.5">
            <button
              type="button"
              aria-label={t('Previous month')}
              onClick={() => go(monthUtils.subMonths(month, 1))}
              className="rounded-full p-1 hover:bg-shell-hover"
            >
              <ChevronLeft className="size-5" />
            </button>
            {monthLabel(month)}
            <button
              type="button"
              aria-label={t('Next month')}
              onClick={() => go(monthUtils.addMonths(month, 1))}
              className="rounded-full p-1 hover:bg-shell-hover"
            >
              <ChevronRight className="size-5" />
            </button>
          </span>
        }
      />
      <PullToRefresh className="pb-28">
        {month !== current && (
          <button
            type="button"
            onClick={() => go(current)}
            className="mx-3 mt-3 w-[calc(100%-24px)] rounded-xl bg-primary-soft py-2 text-[14px] font-semibold text-primary"
          >
            <Trans>Today</Trans>
          </button>
        )}
        {type === 'tracking' ? (
          <div className="mx-3 mt-3 flex items-center justify-between rounded-2xl bg-rta-zero px-4 py-3">
            <span>
              <span className="block text-xl font-bold tabular-nums">
                <span className="privacy-blur">
                  {formatMoney(data?.get('real-saved') ?? 0)}
                </span>
              </span>
              <span className="text-[13px] font-semibold">
                <Trans>Saved</Trans>
              </span>
            </span>
            <span className="text-right text-[12px] text-ink-muted">
              <Trans>Projected savings</Trans>
              <span className="block text-[14px] font-semibold text-ink tabular-nums">
                <span className="privacy-blur">
                  {formatMoney(data?.get('total-saved') ?? 0)}
                </span>
              </span>
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => toBudget !== 0 && setSheet('tobudget')}
            className={cn(
              'mx-3 mt-3 flex w-[calc(100%-24px)] items-center justify-between rounded-2xl px-4 py-3 text-left',
              toBudget > 0
                ? 'bg-rta text-rta-ink'
                : toBudget < 0
                  ? 'bg-rta-negative text-overspent-ink'
                  : 'bg-rta-zero',
            )}
          >
            <span>
              <span className="block text-xl font-bold tabular-nums">
                <span className="privacy-blur">{formatMoney(toBudget)}</span>
              </span>
              <span className="text-[13px] font-semibold">
                {toBudget < 0
                  ? t('Overbudgeted')
                  : toBudget === 0
                    ? t('All money budgeted')
                    : t('To Budget')}
              </span>
            </span>
            {toBudget !== 0 && (
              <span
                className={cn(
                  'rounded-xl px-3 py-1.5 text-[14px] font-bold text-white',
                  toBudget > 0 ? 'bg-rta-button' : 'bg-danger',
                )}
              >
                {toBudget > 0 ? t('Budget') : t('Fix')}
              </span>
            )}
          </button>
        )}
        {overspent.length > 0 && (
          <div className="mx-3 mt-3 flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-sm">
            <span className="grid size-7 place-items-center rounded-full bg-danger text-[13px] font-bold text-white">
              {overspent.length}
            </span>
            <span className="flex-1 text-[14px] font-semibold">
              {overspent.length === 1
                ? t('Overspent category')
                : t('Overspent categories')}
            </span>
            <button
              type="button"
              onClick={() => setSheet('cover')}
              className="rounded-xl bg-primary-soft px-4 py-1.5 text-[14px] font-semibold text-primary"
            >
              <Trans>Cover</Trans>
            </button>
          </div>
        )}
        <UncategorizedBanner />
        {filter !== 'all' && (
          <div className="mx-3 mt-3 flex items-center gap-2 text-[13px] text-ink-muted">
            <TriangleAlert className="size-4" />
            <span className="flex-1">
              <Trans>Some categories are hidden by your current view.</Trans>
            </span>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="font-semibold text-primary"
            >
              <Trans>View all</Trans>
            </button>
          </div>
        )}
        {groups.length > 0 && (
          <div className="mx-3 mt-3 flex items-center gap-2 px-4 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            <span className="flex-1">
              <Trans>Category</Trans>
            </span>
            <button
              type="button"
              onClick={() => setShowSpent(!showSpent)}
              aria-label={
                showSpent ? t('Show budgeted column') : t('Show spent column')
              }
              className="-my-1 flex w-24 items-center justify-end gap-0.5 rounded-md py-1 uppercase active:bg-surface-2"
            >
              {showSpent ? t('Spent') : t('Budgeted')}
              <ChevronsUpDown className="size-3" />
            </button>
            <span className="w-[92px] shrink-0 text-right">
              <Trans>Balance</Trans>
            </span>
          </div>
        )}
        {groups.map(g => {
          const rows = (g.categories ?? []).filter(visible);
          if (filter !== 'all' && rows.length === 0) return null;
          const isCollapsed = collapsed.includes(g.id);
          return (
            <section
              key={g.id}
              className={cn(
                'mx-3 mt-3 overflow-hidden rounded-2xl bg-card shadow-sm',
                g.hidden && 'opacity-60',
              )}
            >
              <button
                type="button"
                aria-expanded={!isCollapsed}
                onClick={() =>
                  setCollapsed(
                    isCollapsed
                      ? collapsed.filter(x => x !== g.id)
                      : [...collapsed, g.id],
                  )
                }
                className="flex w-full items-center gap-2 border-b border-line bg-surface/60 px-3 py-2 text-left"
              >
                <ChevronDown
                  className={cn(
                    'size-4 shrink-0 text-ink-muted transition-transform',
                    isCollapsed && '-rotate-90',
                  )}
                />
                <span className="min-w-0 flex-1 text-[14px] leading-tight font-bold break-words">
                  {g.name}
                </span>
                <span className="w-[84px] shrink-0 text-right text-[11px] leading-tight text-ink-muted">
                  {g.is_income
                    ? t('Received')
                    : showSpent
                      ? t('Spent')
                      : t('Budgeted')}
                  <span className="block text-[13px] font-semibold text-ink tabular-nums">
                    <span className="privacy-blur">
                      {formatMoney(
                        data?.get(
                          g.is_income || showSpent
                            ? cell.groupSpent(g.id)
                            : cell.groupBudgeted(g.id),
                        ) ?? 0,
                      )}
                    </span>
                  </span>
                </span>
                {!g.is_income && (
                  <span className="w-[92px] shrink-0 text-right text-[11px] leading-tight text-ink-muted">
                    <Trans>Balance</Trans>
                    <span className="block text-[13px] font-semibold text-ink tabular-nums">
                      <span className="privacy-blur">
                        {formatMoney(data?.get(cell.groupBalance(g.id)) ?? 0)}
                      </span>
                    </span>
                  </span>
                )}
              </button>
              {!isCollapsed &&
                rows.map(c => {
                  const goal = goalInfo(data, c.id);
                  const selected = editing?.id === c.id;
                  return (
                    <div
                      key={c.id}
                      role="button"
                      tabIndex={0}
                      aria-label={t('{{name}} category', { name: c.name })}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.currentTarget.click();
                        }
                      }}
                      onClick={() =>
                        g.is_income
                          ? void navigate({
                              to: '/categories/$categoryId',
                              params: { categoryId: c.id },
                              search: { month },
                            })
                          : setEditing({ id: c.id, name: c.name })
                      }
                      className={cn(
                        'block w-full cursor-pointer border-b border-line px-4 py-2.5 text-left last:border-b-0',
                        selected && 'bg-row-selected',
                        c.hidden && 'opacity-60',
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span className="min-w-0 flex-1 truncate text-[15px]">
                          {c.name}
                        </span>
                        {!g.is_income && (
                          <span
                            className={cn(
                              'w-24 text-right tabular-nums',
                              selected && 'font-semibold text-primary',
                            )}
                          >
                            <span className="privacy-blur">
                              {formatMoney(
                                data?.get(
                                  showSpent
                                    ? cell.spent(c.id)
                                    : cell.budgeted(c.id),
                                ) ?? 0,
                              )}
                            </span>
                          </span>
                        )}
                        <span className="flex w-[92px] shrink-0 justify-end">
                          <MoneyPill
                            tone={
                              g.is_income ? 'zero' : balanceTone(data, c.id)
                            }
                            amount={
                              g.is_income
                                ? (data?.get(cell.spent(c.id)) ?? 0)
                                : (data?.get(cell.balance(c.id)) ?? 0)
                            }
                          />
                        </span>
                      </span>
                      {showProgress && !g.is_income && (
                        <span className="mt-1.5 block">
                          <ProgressBar
                            goal={goal}
                            balance={data?.get(cell.balance(c.id)) ?? 0}
                            spent={data?.get(cell.spent(c.id)) ?? 0}
                            budgeted={data?.get(cell.budgeted(c.id)) ?? 0}
                          />
                        </span>
                      )}
                    </div>
                  );
                })}
            </section>
          );
        })}
      </PullToRefresh>
      <BudgetSheet
        month={month}
        category={editing}
        onClose={() => setEditing(null)}
      />
      <MobileBudgetMenu
        opened={sheet === 'menu'}
        onClose={() => setSheet(null)}
        month={month}
        showProgress={showProgress}
        onShowProgress={setShowProgress}
        showHidden={showHidden}
        onShowHidden={setShowHidden}
        onEditNotes={() => setSheet('notes')}
        allCollapsed={allCollapsed}
        onToggleAll={() =>
          setCollapsed(allCollapsed ? [] : groups.map(g => g.id))
        }
      />
      <ViewsSheet
        opened={sheet === 'views'}
        onClose={() => setSheet(null)}
        value={filter}
        onChange={setFilter}
      />
      <ToBudgetSheet
        opened={sheet === 'tobudget'}
        onClose={() => setSheet(null)}
        month={month}
        amount={toBudget}
      />
      {sheet === 'notes' && (
        <NotesSheet
          id={`budget-${month}`}
          title={t('Notes for {{month}}', { month: monthLabel(month) })}
          onClose={() => setSheet(null)}
        />
      )}
      <CoverSheet
        opened={sheet === 'cover'}
        onClose={() => setSheet(null)}
        month={month}
        overspent={overspent}
        data={data}
      />
    </div>
  );
}

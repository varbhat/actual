import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { CategoryEntity } from '@actual-app/core/types/models';
import { Pencil } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { MoneyPill } from '#components/ui/MoneyPill';
import { GoalAutomations } from '#features/automations/GoalAutomations';
import { cell, useBudgetActions, useBudgetType } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';
import { useCategoryActions } from '#lib/categories';
import { formatMoney } from '#lib/format';

import { balanceTone } from './balanceTone';
import { CategoryEditPopover } from './CategoryEditPopover';
import { DeleteCategoryDialog } from './DeleteCategoryDialog';
import { goalInfo } from './goal';
import { InspectorCard } from './InspectorCard';
import { NotesCard } from './NotesCard';
import { SummaryLine } from './SummaryLine';

export function CategoryInspector({
  month,
  category,
  data,
}: {
  month: string;
  category: CategoryEntity;
  data?: BudgetMonth;
}) {
  const { t } = useTranslation();
  const type = useBudgetType();
  const actions = useBudgetActions();
  const { updateCategory } = useCategoryActions();
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const budgeted = data?.get(cell.budgeted(category.id)) ?? 0;
  const spent = data?.get(cell.spent(category.id)) ?? 0;
  const balance = data?.get(cell.balance(category.id)) ?? 0;
  const carryIn = balance - budgeted - spent;
  const carryover = data?.raw(cell.carryover(category.id)) === 1;
  const goal = goalInfo(data, category.id);
  const isIncome = !!category.is_income;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <h2 className="min-w-0 flex-1 truncate text-[20px] font-bold">
          {category.name}
        </h2>
        <CategoryEditPopover
          category={category}
          opened={renaming}
          onChange={setRenaming}
        >
          <button
            type="button"
            aria-label={t('Rename category')}
            onClick={() => setRenaming(true)}
            className="rounded-lg p-1.5 text-ink-faint hover:bg-surface-2 hover:text-ink"
          >
            <Pencil className="size-4" />
          </button>
        </CategoryEditPopover>
      </div>

      {!isIncome && (
        <InspectorCard
          title={t('Balance')}
          right={
            <MoneyPill amount={balance} tone={balanceTone(data, category.id)} />
          }
        >
          {type === 'envelope' && (
            <SummaryLine label={t('Balance from last month')} value={carryIn} />
          )}
          <SummaryLine label={t('Budgeted this month')} value={budgeted} sign />
          <SummaryLine label={t('Spent this month')} value={spent} />
          <SummaryLine label={t('Balance')} value={balance} strong />
        </InspectorCard>
      )}

      {!isIncome && (
        <InspectorCard title={t('Goal')}>
          {goal ? (
            <div className="space-y-2 text-[13px]">
              <div className="flex items-center justify-between font-semibold">
                <span
                  className={goal.diff < 0 ? 'text-warning' : 'text-success'}
                >
                  {goal.diff === 0
                    ? t('Fully funded')
                    : goal.diff > 0
                      ? t('Overfunded ({{amount}})', {
                          amount: formatMoney(goal.diff),
                        })
                      : t('Underfunded ({{amount}})', {
                          amount: formatMoney(-goal.diff),
                        })}
                </span>
                <span>{goal.progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-progress-track">
                <div
                  className={cn(
                    'h-full rounded-full',
                    goal.diff < 0
                      ? 'bg-progress-underfunded'
                      : 'bg-progress-funded',
                  )}
                  style={{ width: `${goal.progress}%` }}
                />
              </div>
              <SummaryLine
                label={
                  goal.longGoal ? t('Goal balance') : t('Needed this month')
                }
                value={goal.goal}
              />
              <SummaryLine
                label={goal.longGoal ? t('Current balance') : t('Budgeted')}
                value={goal.have}
              />
              <Button
                variant="primary"
                className="w-full"
                onClick={() =>
                  actions.applySingleTemplate.mutate({
                    month,
                    category: category.id,
                  })
                }
              >
                <Trans>Apply budget template</Trans>
              </Button>
              <GoalAutomations category={category} month={month} hasGoal />
            </div>
          ) : (
            <GoalAutomations
              category={category}
              month={month}
              hasGoal={false}
            />
          )}
        </InspectorCard>
      )}

      {isIncome && type === 'envelope' && (
        <InspectorCard title={t('Income')}>
          <label className="flex cursor-pointer items-center justify-between rounded-lg bg-surface px-3 py-2 text-[13px]">
            <span>
              <Trans>Auto hold</Trans>
              <span className="block text-[12px] text-ink-muted">
                <Trans>
                  Hold this category's income for next month automatically.
                </Trans>
              </span>
            </span>
            <input
              type="checkbox"
              checked={carryover}
              onChange={async e => {
                if (e.target.checked) {
                  await actions.resetHold.mutateAsync({ month });
                }
                actions.setCarryover.mutate({
                  startMonth: month,
                  category: category.id,
                  flag: e.target.checked,
                });
              }}
              className="size-4 accent-[var(--color-primary)]"
            />
          </label>
        </InspectorCard>
      )}

      {!isIncome && (
        <InspectorCard title={t('Budget actions')}>
          <div className="grid gap-1.5">
            <Button
              onClick={() =>
                actions.copySingleMonth.mutate({ month, category: category.id })
              }
            >
              {t("Copy last month's budget")}
            </Button>
            <Button
              onClick={() =>
                actions.setAmount.mutate({
                  month,
                  category: category.id,
                  amount: 0,
                })
              }
            >
              <Trans>Set budget to zero</Trans>
            </Button>
            {[3, 6, 12].map(N => (
              <Button
                key={N}
                onClick={() =>
                  actions.setNMonthAvg.mutate({
                    month,
                    category: category.id,
                    N,
                  })
                }
              >
                {N === 12
                  ? t('Set to yearly average')
                  : t('Set to {{n}} month average', { n: N })}
              </Button>
            ))}
            {type === 'tracking' && (
              <Button
                onClick={() =>
                  actions.copyUntilYearEnd.mutate({
                    month,
                    category: category.id,
                  })
                }
              >
                <Trans>Copy budget until year end</Trans>
              </Button>
            )}
            <Button
              onClick={() =>
                actions.applySingleTemplate.mutate({
                  month,
                  category: category.id,
                })
              }
            >
              <Trans>Apply budget template</Trans>
            </Button>
            <label className="mt-1 flex cursor-pointer items-center justify-between rounded-lg bg-surface px-3 py-2 text-[13px]">
              <Trans>Rollover overspending</Trans>
              <input
                type="checkbox"
                checked={carryover}
                onChange={e =>
                  actions.setCarryover.mutate({
                    startMonth: month,
                    category: category.id,
                    flag: e.target.checked,
                  })
                }
                className="size-4 accent-[var(--color-primary)]"
              />
            </label>
          </div>
        </InspectorCard>
      )}

      <NotesCard id={category.id} />

      <div className="flex gap-2 px-1">
        <Button
          onClick={() =>
            updateCategory.mutate({ id: category.id, hidden: !category.hidden })
          }
        >
          {category.hidden ? t('Show category') : t('Hide category')}
        </Button>
        <Button variant="danger" onClick={() => setDeleting(true)}>
          <Trans>Delete category</Trans>
        </Button>
      </div>
      <DeleteCategoryDialog
        category={category}
        opened={deleting}
        onClose={() => setDeleting(false)}
      />
    </div>
  );
}

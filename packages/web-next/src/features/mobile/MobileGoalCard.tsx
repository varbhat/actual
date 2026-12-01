import { Trans, useTranslation } from 'react-i18next';

import type { CategoryEntity } from '@actual-app/core/types/models';

import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { GoalAutomations } from '#features/automations/GoalAutomations';
import { goalInfo } from '#features/budget/goal';
import { useBudgetActions, useBudgetType } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';
import { formatMoney } from '#lib/format';

import { fundGoalAmount } from './fundGoal';
import { MobileCard } from './MobileCard';
import { undoToast } from './undoToast';

/** YNAB's Target card for Actual goals: progress ring, needed / funded, edit. */
export function MobileGoalCard({
  category,
  month,
  data,
}: {
  category: CategoryEntity;
  month: string;
  data?: BudgetMonth;
}) {
  const { t } = useTranslation();
  const actions = useBudgetActions();
  const type = useBudgetType();
  const goal = goalInfo(data, category.id);
  const fundAmount = fundGoalAmount(type, data, category.id);
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <MobileCard title={t('Goal')}>
      <div className="space-y-3 px-4 pt-1 pb-4 text-[14px]">
        {goal && (
          <>
            <div className="flex items-center gap-4">
              <svg
                viewBox="0 0 64 64"
                className="size-16 shrink-0 -rotate-90"
                aria-label={t('Goal progress {{percent}} percent', {
                  percent: goal.progress,
                })}
              >
                <circle
                  cx="32"
                  cy="32"
                  r={r}
                  fill="none"
                  strokeWidth="7"
                  className="stroke-progress-track"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={r}
                  fill="none"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={`${(goal.progress / 100) * c} ${c}`}
                  className={
                    goal.diff < 0
                      ? 'stroke-progress-underfunded'
                      : 'stroke-progress-funded'
                  }
                />
              </svg>
              <div className="min-w-0">
                <div
                  className={cn(
                    'font-bold',
                    goal.diff < 0 ? 'text-warning' : 'text-success',
                  )}
                >
                  {goal.diff === 0
                    ? t('Fully funded')
                    : goal.diff > 0
                      ? t('Overfunded ({{amount}})', {
                          amount: formatMoney(goal.diff),
                        })
                      : t('{{amount}} more needed', {
                          amount: formatMoney(-goal.diff),
                        })}
                </div>
                <div className="text-[13px] text-ink-muted">
                  {goal.progress}%
                </div>
              </div>
            </div>
            <dl className="grid grid-cols-[1fr_auto] gap-y-1">
              <dt className="text-ink-muted">
                {goal.longGoal ? t('Goal balance') : t('Needed this month')}
              </dt>
              <dd className="privacy-blur text-right tabular-nums">
                {formatMoney(goal.goal)}
              </dd>
              <dt className="text-ink-muted">
                {goal.longGoal ? t('Current balance') : t('Budgeted')}
              </dt>
              <dd className="privacy-blur text-right tabular-nums">
                {formatMoney(goal.have)}
              </dd>
            </dl>
            {fundAmount > 0 && (
              <Button
                className="h-11 w-full justify-between"
                onClick={() =>
                  void actions.transferAvailable
                    .mutateAsync({
                      month,
                      amount: fundAmount,
                      category: category.id,
                    })
                    .then(() =>
                      undoToast(
                        t('Funded {{name}} with {{amount}}', {
                          name: category.name,
                          amount: formatMoney(fundAmount),
                        }),
                        t('Undo'),
                      ),
                    )
                }
              >
                <Trans>Fund goal from To Budget</Trans>
                <span className="privacy-blur tabular-nums">
                  {formatMoney(fundAmount)}
                </span>
              </Button>
            )}
            <Button
              variant="primary"
              className="h-11 w-full"
              onClick={() =>
                actions.applySingleTemplate.mutate({
                  month,
                  category: category.id,
                })
              }
            >
              <Trans>Apply budget template</Trans>
            </Button>
          </>
        )}
        <GoalAutomations category={category} month={month} hasGoal={!!goal} />
      </div>
    </MobileCard>
  );
}

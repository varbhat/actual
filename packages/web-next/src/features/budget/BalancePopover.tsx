import type { ReactElement } from 'react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Clicking a balance pill: move money to another category, cover
// overspending from another category, fund the goal from To Budget, or toggle "Rollover overspending".
import type { CategoryEntity } from '@actual-app/core/types/models';

import { CategoryPicker } from '#components/pickers/CategoryPicker';
import { Button } from '#components/ui/Button';
import { Field, MoneyInput } from '#components/ui/Input';
import { Popover } from '#components/ui/Popover';
import {
  cell,
  useBudgetActions,
  useBudgetMonth,
  useBudgetType,
} from '#lib/budget';
import { formatMoney, formatMoneyForEdit, parseMoney } from '#lib/format';

export function BalancePopover({
  month,
  category,
  balance,
  children,
}: {
  month: string;
  category: CategoryEntity;
  balance: number;
  children: ReactElement;
}) {
  const { t } = useTranslation();
  const type = useBudgetType();
  const [opened, setOpened] = useState(false);
  const [amount, setAmount] = useState('');
  const [other, setOther] = useState<string | null>(null);
  const actions = useBudgetActions();
  const { data } = useBudgetMonth(month);
  const carryover = data?.raw(cell.carryover(category.id)) === 1;
  const overspent = balance < 0;
  const envelope = type === 'envelope';
  // Desktop's "Fund goal from To Budget": the monthly goal shortfall, capped
  // at what's left to budget (not for long-term "by date" goals).
  const goal = data?.raw(cell.goal(category.id)) ?? null;
  const budgeted = data?.get(cell.budgeted(category.id)) ?? 0;
  const toBudget = data?.get('to-budget') ?? 0;
  const fundAmount =
    envelope &&
    goal != null &&
    data?.raw(cell.longGoal(category.id)) !== 1 &&
    budgeted < goal
      ? Math.min(goal - budgeted, toBudget)
      : 0;

  const open = () => {
    setAmount(formatMoneyForEdit(Math.abs(balance)));
    setOther(null);
    setOpened(true);
  };

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      width={300}
      position="bottom-end"
      target={<span onClick={open}>{children}</span>}
    >
      <form
        className="space-y-3"
        onSubmit={e => {
          e.preventDefault();
          if (!other) return;
          const cents = parseMoney(amount) ?? 0;
          if (overspent) {
            actions.coverOverspending.mutate({
              month,
              to: category.id,
              from: other,
              amount: cents,
            });
          } else if (other === 'to-budget') {
            actions.transferCategory.mutate({
              month,
              amount: cents,
              from: category.id,
              to: 'to-budget',
            });
          } else {
            actions.transferCategory.mutate({
              month,
              amount: cents,
              from: category.id,
              to: other,
            });
          }
          setOpened(false);
        }}
      >
        {fundAmount > 0 && (
          <Button
            className="w-full justify-between"
            onClick={() => {
              actions.transferAvailable.mutate({
                month,
                amount: fundAmount,
                category: category.id,
              });
              setOpened(false);
            }}
          >
            <Trans>Fund goal from To Budget</Trans>
            <span className="privacy-blur tabular-nums">
              {formatMoney(fundAmount)}
            </span>
          </Button>
        )}
        {envelope && (
          <>
            <Field label={overspent ? t('Cover overspending') : t('Move')}>
              <MoneyInput
                autoFocus
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
            </Field>
            <Field label={overspent ? t('From') : t('To')}>
              <CategoryPicker
                month={month}
                value={other}
                onChange={setOther}
                excludeIds={[category.id]}
                includeToBudget
              />
            </Field>
          </>
        )}
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2 text-[13px]">
          <span>
            <span className="block font-semibold">
              <Trans>Rollover overspending</Trans>
            </span>
            <span className="block text-[11px] text-ink-muted">
              <Trans>Carry negative balances into next month.</Trans>
            </span>
          </span>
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
        {envelope && (
          <div className="flex justify-end gap-2">
            <Button onClick={() => setOpened(false)}>
              <Trans>Cancel</Trans>
            </Button>
            <Button type="submit" variant="primary" disabled={!other}>
              {t('OK')}
            </Button>
          </div>
        )}
      </form>
    </Popover>
  );
}

import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { ChevronRight, Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { MoneyPill } from '#components/ui/MoneyPill';
import { balanceTone } from '#features/budget/balanceTone';
import { DeleteCategoryDialog } from '#features/budget/DeleteCategoryDialog';
import { NotesCard } from '#features/budget/NotesCard';
import {
  cell,
  useBudgetActions,
  useBudgetMonth,
  useBudgetType,
} from '#lib/budget';
import { useCategoryActions } from '#lib/categories';
import { useCategories } from '#lib/data';
import { formatMoney, monthLabel } from '#lib/format';

import { BudgetSheet } from './BudgetSheet';
import { MobileCard } from './MobileCard';
import { MobileGoalCard } from './MobileGoalCard';
import { MobileHeader } from './MobileHeader';
import { MobileTransactionList } from './MobileTransactionList';
import { NameSheet } from './NameSheet';

/**
 * Category details (YNAB app's category page) with Actual's features:
 * balance breakdown (tap Budgeted / Balance to budget or move money, Spent to
 * jump to the activity), goal, budget actions, rollover / auto hold, notes,
 * rename / hide / delete, and the month's transactions.
 */
export function MobileCategoryPage({
  categoryId,
  month,
}: {
  categoryId: string;
  month: string;
}) {
  const { t } = useTranslation();
  const type = useBudgetType();
  const { data: cats } = useCategories();
  const { data } = useBudgetMonth(month);
  const actions = useBudgetActions();
  const { updateCategory } = useCategoryActions();
  const [sheet, setSheet] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const activityRef = useRef<HTMLHeadingElement>(null);
  const cat = cats?.list.find(c => c.id === categoryId);
  const budgeted = data?.get(cell.budgeted(categoryId)) ?? 0;
  const spent = data?.get(cell.spent(categoryId)) ?? 0;
  const balance = data?.get(cell.balance(categoryId)) ?? 0;
  const carryover = data?.raw(cell.carryover(categoryId)) === 1;
  const isIncome = !!cat?.is_income;
  const mon = monthLabel(month, 'MMM');
  const row = (
    label: string,
    value: ReactNode,
    onClick?: () => void,
    strong = false,
  ) => (
    <button
      type="button"
      disabled={!onClick}
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 border-t border-line px-4 py-3 text-left text-[15px]',
        strong && 'font-bold',
      )}
    >
      <span className="min-w-0 flex-1">{label}</span>
      {value}
      {onClick && <ChevronRight className="size-4 text-ink-faint" />}
    </button>
  );
  const money = (v: number, sign = false) => (
    <span className="tabular-nums">
      <span className="privacy-blur">
        {(sign && v > 0 ? '+' : '') + formatMoney(v)}
      </span>
    </span>
  );
  const action = (label: string, run: () => void) => (
    <button
      key={label}
      type="button"
      onClick={run}
      className="w-full border-t border-line px-4 py-3 text-left text-[15px] text-primary"
    >
      {label}
    </button>
  );
  if (!cat) {
    return (
      <div className="flex h-full flex-col">
        <MobileHeader title="" back />
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col">
      <MobileHeader title={cat.name} back />
      <div className="min-h-0 flex-1 overflow-y-auto pb-24">
        <MobileCard title={isIncome ? t('Income') : t('Balance')}>
          {!isIncome &&
            type === 'envelope' &&
            row(
              t('Balance from last month'),
              money(balance - budgeted - spent),
            )}
          {(!isIncome || type === 'tracking') &&
            row(
              t('Budgeted in {{month}}', { month: mon }),
              money(budgeted, true),
              () => setSheet(true),
            )}
          {row(
            isIncome
              ? t('Received in {{month}}', { month: mon })
              : t('Spent in {{month}}', { month: mon }),
            money(spent),
            () => activityRef.current?.scrollIntoView({ behavior: 'smooth' }),
          )}
          {!isIncome &&
            row(
              t('Balance'),
              <MoneyPill
                readOnly
                amount={balance}
                tone={balanceTone(data, categoryId)}
              />,
              () => setSheet(true),
              true,
            )}
        </MobileCard>

        {!isIncome && (
          <MobileGoalCard category={cat} month={month} data={data} />
        )}

        {!isIncome && (
          <MobileCard title={t('Budget actions')}>
            {action(t("Copy last month's budget"), () =>
              actions.copySingleMonth.mutate({ month, category: categoryId }),
            )}
            {[3, 6, 12].map(N =>
              action(
                N === 12
                  ? t('Set to yearly average')
                  : t('Set to {{n}} month average', { n: N }),
                () =>
                  actions.setNMonthAvg.mutate({
                    month,
                    category: categoryId,
                    N,
                  }),
              ),
            )}
            {type === 'tracking' &&
              action(t('Copy budget until year end'), () =>
                actions.copyUntilYearEnd.mutate({
                  month,
                  category: categoryId,
                }),
              )}
            {action(t('Set budget to zero'), () =>
              actions.setAmount.mutate({
                month,
                category: categoryId,
                amount: 0,
              }),
            )}
            <label className="flex items-center justify-between border-t border-line px-4 py-3 text-[15px]">
              <Trans>Rollover overspending</Trans>
              <input
                type="checkbox"
                checked={carryover}
                onChange={e =>
                  actions.setCarryover.mutate({
                    startMonth: month,
                    category: categoryId,
                    flag: e.target.checked,
                  })
                }
                className="size-5 accent-[var(--color-primary)]"
              />
            </label>
          </MobileCard>
        )}

        {isIncome && type === 'envelope' && (
          <MobileCard title={t('Income')}>
            <label className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-[15px]">
              <span>
                <Trans>Auto hold</Trans>
                <span className="block text-[13px] text-ink-muted">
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
                    category: categoryId,
                    flag: e.target.checked,
                  });
                }}
                className="size-5 accent-[var(--color-primary)]"
              />
            </label>
          </MobileCard>
        )}

        <div className="mx-3 mt-3">
          <NotesCard id={categoryId} />
        </div>

        <div className="mx-3 mt-3 grid gap-2">
          <button
            type="button"
            onClick={() => setRenaming(true)}
            className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-primary-soft text-[15px] font-semibold text-primary"
          >
            <Pencil className="size-4" />
            <Trans>Rename category</Trans>
          </button>
          <button
            type="button"
            onClick={() =>
              updateCategory.mutate({ id: categoryId, hidden: !cat.hidden })
            }
            className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-primary-soft text-[15px] font-semibold text-primary"
          >
            {cat.hidden ? (
              <Eye className="size-4" />
            ) : (
              <EyeOff className="size-4" />
            )}
            {cat.hidden ? t('Show category') : t('Hide category')}
          </button>
          <button
            type="button"
            onClick={() => setDeleting(true)}
            className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-danger-soft text-[15px] font-semibold text-danger"
          >
            <Trash2 className="size-4" />
            <Trans>Delete category</Trans>
          </button>
        </div>

        <h2
          ref={activityRef}
          className="mx-4 mt-5 mb-1 text-[12px] font-semibold tracking-[0.06em] text-ink-muted uppercase"
        >
          {isIncome
            ? t('Received in {{month}}', { month: mon })
            : t('Activity in {{month}}', { month: mon })}
        </h2>
        <MobileTransactionList
          scope="all"
          showAccount
          filters={[
            { category: categoryId },
            { date: { $transform: '$month', $eq: month } },
          ]}
        />
      </div>
      {sheet && (
        <BudgetSheet
          month={month}
          category={{ id: cat.id, name: cat.name }}
          onClose={() => setSheet(false)}
        />
      )}
      {renaming && (
        <NameSheet
          title={t('Rename category')}
          initial={cat.name}
          onSave={name => updateCategory.mutate({ id: categoryId, name })}
          onClose={() => setRenaming(false)}
        />
      )}
      <DeleteCategoryDialog
        category={cat}
        opened={deleting}
        onClose={() => setDeleting(false)}
      />
    </div>
  );
}

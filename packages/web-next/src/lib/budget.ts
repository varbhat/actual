// Budget month data and budget actions. Values come from loot-core's
// `envelope-budget-month` / `tracking-budget-month` handlers (one round trip
// per month) and are keyed by their short cell name, e.g. `budget-<catId>`.
import * as monthUtils from '@actual-app/core/shared/months';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { send } from './backend';
import { keys } from './data';
import { useSyncedPref } from './prefs';

export type BudgetType = 'envelope' | 'tracking';

export type BudgetMonth = {
  month: string;
  /** Cell value, 0 when empty. */
  get: (name: string) => number;
  /** Cell value, null when the cell is empty (e.g. no goal set). */
  raw: (name: string) => number | null;
};

export function useBudgetType(): BudgetType {
  const [type] = useSyncedPref('budgetType');
  return type === 'tracking' ? 'tracking' : 'envelope';
}

const ENVELOPE_EXTRA_CELLS = ['buffered-auto', 'buffered-selected'];

/** Query options for one month's budget sheet (shared by useBudgetMonth and multi-month readers). */
export function budgetMonthQuery(type: BudgetType, month: string) {
  return {
    queryKey: keys.budgetMonth(type, month),
    queryFn: async (): Promise<BudgetMonth> => {
      const cells =
        type === 'tracking'
          ? await send('tracking-budget-month', { month })
          : [
              ...(await send('envelope-budget-month', { month })),
              // Not part of envelope-budget-month: the auto hold (income
              // rollover) and the hold actually applied (manual, else auto).
              ...(await Promise.all(
                ENVELOPE_EXTRA_CELLS.map(name =>
                  send('get-cell', {
                    sheetName: monthUtils.sheetForMonth(month),
                    name,
                  }).catch(() => ({ name, value: 0 })),
                ),
              )),
            ];
      const values = new Map<string, number | null>();
      for (const cell of cells as Array<{ name: string; value: unknown }>) {
        const short = cell.name.includes('!')
          ? cell.name.split('!')[1]
          : cell.name;
        const v = cell.value;
        values.set(
          short,
          v === '' || v == null ? null : typeof v === 'number' ? v : Number(v),
        );
      }
      return {
        month,
        get: (name: string) => values.get(name) ?? 0,
        raw: (name: string) => values.get(name) ?? null,
      };
    },
  };
}

export function useBudgetMonth(month: string) {
  const type = useBudgetType();
  return useQuery({
    ...budgetMonthQuery(type, month),
    placeholderData: prev => prev,
  });
}

/** Category-level cell names (envelope + tracking share most of them). */
export const cell = {
  budgeted: (id: string) => `budget-${id}`,
  spent: (id: string) => `sum-amount-${id}`,
  balance: (id: string) => `leftover-${id}`,
  carryover: (id: string) => `carryover-${id}`,
  goal: (id: string) => `goal-${id}`,
  longGoal: (id: string) => `long-goal-${id}`,
  groupBudgeted: (id: string) => `group-budget-${id}`,
  groupSpent: (id: string) => `group-sum-amount-${id}`,
  groupBalance: (id: string) => `group-leftover-${id}`,
};

function useBudgetMutation<V>(fn: (vars: V) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ['zero_budgets'] }),
  });
}

export function useBudgetActions() {
  const [currency] = useSyncedPref('defaultCurrencyCode');
  const currencyCode = currency ?? '';
  return {
    setAmount: useBudgetMutation(
      (v: { month: string; category: string; amount: number }) =>
        send('budget/budget-amount', v),
    ),
    copyPreviousMonth: useBudgetMutation((v: { month: string }) =>
      send('budget/copy-previous-month', v),
    ),
    setZero: useBudgetMutation((v: { month: string }) =>
      send('budget/set-zero', v),
    ),
    set3MonthAvg: useBudgetMutation((v: { month: string }) =>
      send('budget/set-3month-avg', v),
    ),
    set6MonthAvg: useBudgetMutation((v: { month: string }) =>
      send('budget/set-6month-avg', v),
    ),
    set12MonthAvg: useBudgetMutation((v: { month: string }) =>
      send('budget/set-12month-avg', v),
    ),
    applyTemplates: useBudgetMutation((v: { month: string }) =>
      send('budget/apply-goal-template', v),
    ),
    /** Group menu "Overwrite with templates" (visible categories of one group). */
    applyGroupTemplates: useBudgetMutation(
      (v: { month: string; categories: string[] }) =>
        send('budget/apply-multiple-templates', {
          month: v.month,
          categoryIds: v.categories,
        }),
    ),
    overwriteTemplates: useBudgetMutation((v: { month: string }) =>
      send('budget/overwrite-goal-template', v),
    ),
    applySingleTemplate: useBudgetMutation(
      (v: { month: string; category: string }) =>
        send('budget/apply-single-template', v),
    ),
    copySingleMonth: useBudgetMutation(
      (v: { month: string; category: string }) =>
        send('budget/copy-single-month', v),
    ),
    // Holding replaces any auto hold (income rollover), as on desktop.
    holdForNextMonth: useBudgetMutation(
      async (v: { month: string; amount: number }) => {
        await send('budget/reset-income-carryover', { month: v.month });
        return send('budget/hold-for-next-month', v);
      },
    ),
    resetHold: useBudgetMutation((v: { month: string }) =>
      send('budget/reset-hold', v),
    ),
    coverOverspending: useBudgetMutation(
      (v: { month: string; to: string; from: string; amount?: number }) =>
        send('budget/cover-overspending', { ...v, currencyCode }),
    ),
    coverOverbudgeted: useBudgetMutation(
      (v: { month: string; category: string; amount?: number }) =>
        send('budget/cover-overbudgeted', { ...v, currencyCode }),
    ),
    transferAvailable: useBudgetMutation(
      (v: { month: string; amount: number; category: string }) =>
        send('budget/transfer-available', v),
    ),
    transferCategory: useBudgetMutation(
      (v: { month: string; amount: number; from: string; to: string }) =>
        send('budget/transfer-category', { ...v, currencyCode }),
    ),
    setNMonthAvg: useBudgetMutation(
      (v: { month: string; category: string; N: number }) =>
        send('budget/set-n-month-avg', v),
    ),
    copyUntilYearEnd: useBudgetMutation(
      (v: { month: string; category: string }) =>
        send('budget/copy-until-year-end', v),
    ),
    resetIncomeCarryover: useBudgetMutation((v: { month: string }) =>
      send('budget/reset-income-carryover', v),
    ),
    checkTemplates: useBudgetMutation(() => send('budget/check-templates')),
    cleanupTemplates: useBudgetMutation((v: { month: string }) =>
      send('budget/cleanup-goal-template', v),
    ),
    setCarryover: useBudgetMutation(
      (v: { startMonth: string; category: string; flag: boolean }) =>
        send('budget/set-carryover', v),
    ),
  };
}

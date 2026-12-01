import { useTranslation } from 'react-i18next';

import { useQueries } from '@tanstack/react-query';

import { toast } from '#components/ui/Toast';
import { budgetMonthQuery, useBudgetActions, useBudgetType } from '#lib/budget';
import { formatMoney, monthUtils } from '#lib/format';

/**
 * YNAB's "Assign ▾ → Auto" list, built on Actual's month-wide budget actions.
 * Each line shows the total it would budget for the month (from the past
 * months' sheets), like YNAB's amounts next to each option.
 */
export function AutoAssignList({
  month,
  onDone,
}: {
  month: string;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const type = useBudgetType();
  const a = useBudgetActions();
  const past = Array.from({ length: 12 }, (_, i) =>
    monthUtils.subMonths(month, i + 1),
  );
  const sheets = useQueries({
    queries: past.map(m => budgetMonthQuery(type, m)),
  });
  const spent = sheets.map(q => Math.abs(q.data?.get('total-spent') ?? 0));
  const avg = (n: number) =>
    Math.round(spent.slice(0, n).reduce((s, v) => s + v, 0) / n);
  const lastBudgeted = Math.abs(sheets[0]?.data?.get('total-budgeted') ?? 0);
  const loading = sheets.some(q => q.isPending);
  const run = (fn: () => Promise<unknown>, done: string) => () => {
    onDone();
    void fn().then(res =>
      toast((res as { message?: string } | undefined)?.message ?? done, {
        tone: 'success',
      }),
    );
  };
  const options: Array<{
    label: string;
    amount: number | null;
    onClick: () => void;
  }> = [
    {
      label: t('Apply budget template'),
      amount: null,
      onClick: run(
        () => a.applyTemplates.mutateAsync({ month }),
        t('Templates applied'),
      ),
    },
    {
      label: t("Copy last month's budget"),
      amount: lastBudgeted,
      onClick: run(
        () => a.copyPreviousMonth.mutateAsync({ month }),
        t("Copied last month's budget"),
      ),
    },
    {
      label: t('Set budgets to 3 month average'),
      amount: avg(3),
      onClick: run(
        () => a.set3MonthAvg.mutateAsync({ month }),
        t('Budgets set to 3 month average'),
      ),
    },
    {
      label: t('Set budgets to 6 month average'),
      amount: avg(6),
      onClick: run(
        () => a.set6MonthAvg.mutateAsync({ month }),
        t('Budgets set to 6 month average'),
      ),
    },
    {
      label: t('Set budgets to 12 month average'),
      amount: avg(12),
      onClick: run(
        () => a.set12MonthAvg.mutateAsync({ month }),
        t('Budgets set to 12 month average'),
      ),
    },
    {
      label: t('Set budgets to zero'),
      amount: 0,
      onClick: run(
        () => a.setZero.mutateAsync({ month }),
        t('Budgets set to zero'),
      ),
    },
  ];
  return (
    <ul className="space-y-0.5">
      {options.map(o => (
        <li key={o.label}>
          <button
            type="button"
            onClick={o.onClick}
            className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-[13px] hover:bg-primary-soft"
          >
            <span>{o.label}</span>
            {o.amount != null && (
              <span className="privacy-blur font-semibold tabular-nums text-ink-muted">
                {loading ? '…' : formatMoney(o.amount)}
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}

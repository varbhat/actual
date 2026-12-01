import { Trans, useTranslation } from 'react-i18next';

import { useQueries } from '@tanstack/react-query';

import {
  budgetMonthQuery,
  cell,
  useBudgetActions,
  useBudgetType,
} from '#lib/budget';
import { formatMoney, monthUtils } from '#lib/format';

import { Sheet } from './Sheet';
import { SheetRow } from './SheetRow';

/** YNAB's per-category Auto-Assign, on Actual's per-category budget actions, with amounts. */
export function CategoryAutoSheet({
  opened,
  onClose,
  month,
  category,
}: {
  opened: boolean;
  onClose: () => void;
  month: string;
  category: { id: string; name: string };
}) {
  const { t } = useTranslation();
  const type = useBudgetType();
  const a = useBudgetActions();
  const past = Array.from({ length: 12 }, (_, i) =>
    monthUtils.subMonths(month, i + 1),
  );
  const sheets = useQueries({
    queries: opened ? past.map(m => budgetMonthQuery(type, m)) : [],
  });
  const spent = sheets.map(q =>
    Math.abs(q.data?.get(cell.spent(category.id)) ?? 0),
  );
  const avg = (n: number) =>
    Math.round(spent.slice(0, n).reduce((s, v) => s + v, 0) / n);
  const lastBudgeted = sheets[0]?.data?.get(cell.budgeted(category.id)) ?? 0;
  const amount = (v: number) => (
    <span className="privacy-blur font-semibold text-ink-muted tabular-nums">
      {formatMoney(v)}
    </span>
  );
  const pick = (fn: () => void) => () => {
    fn();
    onClose();
  };
  return (
    <Sheet
      opened={opened}
      onClose={onClose}
      title={t('Auto-budget {{name}}', { name: category.name })}
    >
      <div className="space-y-1 pb-2">
        <SheetRow
          onClick={pick(() =>
            a.applySingleTemplate.mutate({ month, category: category.id }),
          )}
        >
          <Trans>Apply budget template</Trans>
        </SheetRow>
        <SheetRow
          onClick={pick(() =>
            a.copySingleMonth.mutate({ month, category: category.id }),
          )}
          right={amount(lastBudgeted)}
        >
          {t("Last month's budget")}
        </SheetRow>
        {[3, 6, 12].map(n => (
          <SheetRow
            key={n}
            onClick={pick(() =>
              a.setNMonthAvg.mutate({ month, category: category.id, N: n }),
            )}
            right={amount(avg(n))}
          >
            {n === 12
              ? t('Yearly average spent')
              : t('{{n}}-month average spent', { n })}
          </SheetRow>
        ))}
        <SheetRow
          onClick={pick(() =>
            a.setAmount.mutate({ month, category: category.id, amount: 0 }),
          )}
          right={amount(0)}
        >
          <Trans>Set to zero</Trans>
        </SheetRow>
      </div>
    </Sheet>
  );
}

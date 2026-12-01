import { useTranslation } from 'react-i18next';

import { ArrowBigDown, ArrowBigUp } from 'lucide-react';

import { formatMoney } from '#lib/format';

/**
 * Desktop calendar's month totals: green ↑ income and red ↓ expenses (as a
 * positive amount); a side with nothing is left out.
 */
export function MonthTotals({
  income,
  expense,
  className,
}: {
  income: number;
  /** Negative cents, as summed from transactions. */
  expense: number;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] font-semibold tabular-nums ${className ?? ''}`}
    >
      {income !== 0 && (
        <span
          className="inline-flex items-center gap-0.5 text-success"
          aria-label={t('Income')}
        >
          <ArrowBigUp className="size-4 shrink-0 fill-current" aria-hidden />
          <span className="privacy-blur">{formatMoney(income)}</span>
        </span>
      )}
      {expense !== 0 && (
        <span
          className="inline-flex items-center gap-0.5 text-danger"
          aria-label={t('Expenses')}
        >
          <ArrowBigDown className="size-4 shrink-0 fill-current" aria-hidden />
          <span className="privacy-blur">{formatMoney(Math.abs(expense))}</span>
        </span>
      )}
    </div>
  );
}

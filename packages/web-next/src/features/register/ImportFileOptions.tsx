import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';

import { DATE_ORDERS } from './importParse';
import type { DateOrder } from './importParse';

/**
 * Import options for QIF / OFX / CAMT files (desktop's import modal): date
 * format and flip amount for QIF, plus the parse options (notes, swap payee
 * and memo, memo fallback) that re-read the file when changed.
 */
export function ImportFileOptions({
  fileType,
  dateOrder,
  onDateOrder,
  invalidDates,
  flipAmount,
  onFlipAmount,
  importNotes,
  onImportNotes,
  swapPayeeMemo,
  onSwapPayeeMemo,
  memoFallback,
  onMemoFallback,
  disabled,
}: {
  fileType: string;
  dateOrder: DateOrder | null;
  onDateOrder: (order: DateOrder) => void;
  /** Rows whose date doesn't parse with the chosen format. */
  invalidDates: number;
  flipAmount: boolean;
  onFlipAmount: (v: boolean) => void;
  importNotes: boolean;
  onImportNotes: (v: boolean) => void;
  swapPayeeMemo: boolean;
  onSwapPayeeMemo: (v: boolean) => void;
  memoFallback: boolean;
  onMemoFallback: (v: boolean) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const isQif = fileType === 'qif';
  const isOfx = fileType === 'ofx' || fileType === 'qfx';
  const check = (
    checked: boolean,
    onChange: (v: boolean) => void,
    label: ReactNode,
  ) => (
    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={e => onChange(e.target.checked)}
        className="size-4 accent-[var(--color-primary)]"
      />
      {label}
    </label>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {isQif && (
        <label className="flex items-center gap-2">
          <Trans>Date format</Trans>
          <select
            aria-label={t('Date format')}
            value={dateOrder ?? ''}
            onChange={e => {
              const order = DATE_ORDERS.find(o => o === e.target.value);
              if (order) onDateOrder(order);
            }}
            className={cn(inputClass, 'h-8 w-36 px-2')}
          >
            {DATE_ORDERS.map(o => (
              <option key={o} value={o}>
                {o.toUpperCase()}
              </option>
            ))}
          </select>
        </label>
      )}
      {isQif && invalidDates > 0 && (
        <span className="text-danger">
          {t("Dates that don't match this format: {{count}}", {
            count: invalidDates,
          })}
        </span>
      )}
      {isQif && check(flipAmount, onFlipAmount, <Trans>Flip amount</Trans>)}
      {check(importNotes, onImportNotes, <Trans>Import notes from file</Trans>)}
      {check(
        swapPayeeMemo,
        onSwapPayeeMemo,
        <Trans>Swap payee and memo</Trans>,
      )}
      {isOfx &&
        check(
          memoFallback,
          onMemoFallback,
          <Trans>Use memo as a fallback for empty payees</Trans>,
        )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useBudgetActions } from '#lib/budget';
import { formatMoney, formatMoneyForEdit, parseMoney } from '#lib/format';

/** Inline-editable budgeted amount. Enter saves, Esc cancels, maths allowed. */
export function BudgetedCell({
  month,
  categoryId,
  value,
}: {
  month: string;
  categoryId: string;
  value: number;
}) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  const { setAmount } = useBudgetActions();

  useEffect(() => {
    if (editing) ref.current?.select();
  }, [editing]);

  const commit = () => {
    const cents = parseMoney(draft);
    setEditing(false);
    if (cents != null && cents !== value) {
      setAmount.mutate({ month, category: categoryId, amount: cents });
    }
  };

  return (
    <div
      role="cell"
      data-budget-cell={categoryId}
      className="flex justify-end"
      onClick={e => e.stopPropagation()}
    >
      {editing ? (
        <input
          ref={ref}
          aria-label={t('Budgeted')}
          value={draft}
          inputMode="decimal"
          onChange={e => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit();
              // Enter / Shift+Enter moves to the next / previous category.
              const cells = [
                ...document.querySelectorAll<HTMLElement>('[data-budget-cell]'),
              ];
              const i = cells.findIndex(
                c => c.dataset.budgetCell === categoryId,
              );
              const next = cells[e.shiftKey ? i - 1 : i + 1];
              if (next) {
                requestAnimationFrame(() =>
                  next.querySelector('button')?.click(),
                );
              }
            } else if (e.key === 'Escape') {
              setEditing(false);
            }
          }}
          className="h-8 w-[116px] rounded-lg border border-primary bg-canvas px-2 text-right text-[13px] tabular-nums outline-none ring-2 ring-primary/20"
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setDraft(formatMoneyForEdit(value));
            setEditing(true);
          }}
          className="h-8 w-[116px] rounded-lg px-2 text-right text-[13px] tabular-nums hover:bg-canvas hover:ring-1 hover:ring-line-strong"
        >
          <span className="privacy-blur">{formatMoney(value)}</span>
        </button>
      )}
    </div>
  );
}
